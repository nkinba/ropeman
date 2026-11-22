import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findHits, parseTerms } from './check-private-terms.mjs';

const script = join(__dirname, 'check-private-terms.mjs');
// A git hook exports these, and a child git would then act on the outer repo
const env = Object.fromEntries(
	Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_'))
);

describe('parseTerms', () => {
	it('compiles one case-insensitive term per line and skips comments and blank lines', () => {
		const text = '# companies\n\nacme\n  # indented comment\nwidget(?!s)\n';

		const terms = parseTerms(text);

		expect(terms).toHaveLength(2);
		expect(terms[0].test('ACME Corp')).toBe(true);
		expect(terms[1].test('widgets')).toBe(false);
	});

	it('throws naming the line of an invalid regex', () => {
		const text = 'acme\n# note\nfoo(bar\n';

		expect(() => parseTerms(text)).toThrow(/line 3/);
	});

	it('throws naming the line of a term that matches the empty string', () => {
		const text = 'acme\nwidget|\n';

		expect(() => parseTerms(text)).toThrow(/line 2/);
	});
});

describe('findHits', () => {
	it('reports the 1-based line and the matched text of every hit', () => {
		const terms = parseTerms('acme\n');

		const hits = findHits('intro\nApplied to ACME today\nnothing\nacme again', terms);

		expect(hits).toEqual([
			{ line: 2, match: 'ACME' },
			{ line: 4, match: 'acme' }
		]);
	});

	it('lets a lookahead keep a company name from matching a longer word', () => {
		const terms = parseTerms('토스(?!트)\n');

		const hits = findHits('에러 토스트를 띄운다\n토스 앱 출시', terms);

		expect(hits).toEqual([{ line: 2, match: '토스' }]);
	});

	it('matches a term hard-wrapped across lines and reports the line where it starts', () => {
		const terms = parseTerms('samsung\\s+electronics\n');

		const hits = findHits('intro\nmet samsung\nelectronics today', terms);

		expect(hits).toEqual([{ line: 2, match: 'samsung\nelectronics' }]);
	});

	it('matches decomposed (NFD) Hangul against a composed term', () => {
		const terms = parseTerms('삼성\n');

		const hits = findHits('삼성 본사'.normalize('NFD'), terms);

		expect(hits).toEqual([{ line: 1, match: '삼성' }]);
	});
});

describe('check-private-terms CLI', () => {
	let root: string;
	let repo: string;

	const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, env });
	const run = (cwd: string, ...args: string[]) => {
		const result = spawnSync('node', [script, ...args], { cwd, env, encoding: 'utf8' });
		return { status: result.status, output: result.stdout + result.stderr };
	};
	const write = (dir: string, file: string, data: string | Buffer) =>
		writeFileSync(join(dir, file), data);
	const stage = (dir: string, file: string, data: string | Buffer) => {
		write(dir, file, data);
		git(dir, 'add', file);
	};
	const expectOneLineError = ({ status, output }: { status: number | null; output: string }) => {
		expect(status).toBe(1);
		expect(output.trim().split('\n')).toHaveLength(1);
		expect(output).toContain(join('.private', 'blocked-terms.txt'));
		expect(output).not.toMatch(/^\s+at /m);
	};

	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), 'private-terms-'));
		repo = join(root, 'repo');
		mkdirSync(repo);
		git(repo, 'init', '-q', '-b', 'main');
		git(repo, 'config', 'user.name', 'Test');
		git(repo, 'config', 'user.email', 'test@example.com');
		git(repo, 'config', 'commit.gpgsign', 'false');
		mkdirSync(join(repo, '.private'));
		write(repo, '.private/blocked-terms.txt', '# private\nacme\n');
	});

	afterEach(() => {
		rmSync(root, { recursive: true, force: true });
	});

	it('blocks staged content that carries a term and names the file and line', () => {
		stage(repo, 'notes.md', 'first line\nmet the acme team\n');

		const { status, output } = run(repo, '--staged');

		expect(status).toBe(1);
		expect(output).toContain('notes.md:2: "acme"');
	});

	it('blocks a staged file whose name carries a term', () => {
		stage(repo, 'acme-prep.md', 'clean\n');

		const { status, output } = run(repo, '--staged');

		expect(status).toBe(1);
		expect(output).toContain('acme-prep.md');
	});

	it('checks the staged bytes, not later edits in the working tree', () => {
		stage(repo, 'notes.md', 'clean\n');
		write(repo, 'notes.md', 'met the acme team\n');

		const { status } = run(repo, '--staged');

		expect(status).toBe(0);
	});

	it('skips a file with a NUL in its first 8000 bytes', () => {
		stage(repo, 'image.bin', 'acme\0binary');

		const { status } = run(repo, '--staged');

		expect(status).toBe(0);
	});

	it('scans a text file whose first NUL comes after byte 8000', () => {
		stage(repo, 'notes.md', `met the acme team\n${'x'.repeat(9000)}\0`);

		const { status, output } = run(repo, '--staged');

		expect(status).toBe(1);
		expect(output).toContain('notes.md:1: "acme"');
	});

	it('scans a UTF-16LE file that starts with a byte order mark', () => {
		const utf16 = Buffer.concat([
			Buffer.from([0xff, 0xfe]),
			Buffer.from('intro\nmet the acme team\n', 'utf16le')
		]);
		stage(repo, 'notes.txt', utf16);

		const { status, output } = run(repo, '--staged');

		expect(status).toBe(1);
		expect(output).toContain('notes.txt:2: "acme"');
	});

	it('blocks decomposed (NFD) Hangul in a staged file', () => {
		write(repo, '.private/blocked-terms.txt', '삼성\n');
		stage(repo, 'notes.md', '삼성 본사 방문\n'.normalize('NFD'));

		const { status, output } = run(repo, '--staged');

		expect(status).toBe(1);
		expect(output).toContain('notes.md:1: "삼성"');
	});

	it('checks a staged submodule without reading it as a blob', () => {
		// A submodule's commit lives in the submodule's repo, not in this one
		const submoduleCommit = 'a'.repeat(40);
		git(repo, 'update-index', '--add', '--cacheinfo', `160000,${submoduleCommit},sm`);

		const result = run(repo, '--staged');

		expect(result).toEqual({ status: 0, output: '' });
	});

	it('passes when the checkout has no term list', () => {
		rmSync(join(repo, '.private'), { recursive: true });
		stage(repo, 'notes.md', 'met the acme team\n');

		const { status, output } = run(repo, '--staged');

		expect({ status, output }).toEqual({ status: 0, output: '' });
	});

	it('fails when .private is a link to a folder that is gone', () => {
		rmSync(join(repo, '.private'), { recursive: true });
		symlinkSync(join(root, 'unmounted-drive'), join(repo, '.private'));
		stage(repo, 'notes.md', 'met the acme team\n');

		const result = run(repo, '--staged');

		expectOneLineError(result);
	});

	it('fails when the list holds no terms', () => {
		write(repo, '.private/blocked-terms.txt', '# only a comment\n\n');
		stage(repo, 'notes.md', 'clean\n');

		const result = run(repo, '--staged');

		expectOneLineError(result);
	});

	it('fails in one line when the list holds an invalid regex', () => {
		write(repo, '.private/blocked-terms.txt', 'acme\nfoo(bar\n');
		stage(repo, 'notes.md', 'clean\n');

		const result = run(repo, '--staged');

		expectOneLineError(result);
		expect(result.output).toContain('line 2');
	});

	it('fails in one line when a term matches the empty string', () => {
		write(repo, '.private/blocked-terms.txt', 'acme|\n');
		stage(repo, 'notes.md', 'clean\n');

		const result = run(repo, '--staged');

		expectOneLineError(result);
		expect(result.output).toContain('line 1');
	});

	it('reads the main checkout list from a linked worktree', () => {
		stage(repo, 'README.md', 'hello\n');
		git(repo, 'commit', '-q', '-m', 'init');
		const worktree = join(root, 'wt');
		git(repo, 'worktree', 'add', '-q', '-b', 'feature', worktree);
		stage(worktree, 'notes.md', 'met the acme team\n');

		const { status, output } = run(worktree, '--staged');

		expect(status).toBe(1);
		expect(output).toContain('notes.md:1: "acme"');
	});

	it('blocks a commit message body with a term', () => {
		write(repo, 'MSG', 'fix: tidy\n\nprep for acme\n');

		const { status, output } = run(repo, '--commit-msg', 'MSG');

		expect(status).toBe(1);
		expect(output).toContain('MSG:3: "acme"');
	});

	it('blocks a term on a # line, which git commit -m keeps in the message', () => {
		write(repo, 'MSG', 'feat: x\n\n# acme notes\n');

		const { status, output } = run(repo, '--commit-msg', 'MSG');

		expect(status).toBe(1);
		expect(output).toContain('MSG:3: "acme"');
	});

	it('blocks a term below a scissors line, which git commit -m keeps in the message', () => {
		const message = [
			'docs: drop a name',
			'# ------------------------ >8 ------------------------',
			'met the acme team'
		].join('\n');
		write(repo, 'MSG', message);

		const { status, output } = run(repo, '--commit-msg', 'MSG');

		expect(status).toBe(1);
		expect(output).toContain('MSG:3: "acme"');
	});
});
