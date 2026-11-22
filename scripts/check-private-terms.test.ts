import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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
});

describe('check-private-terms CLI', () => {
	let root: string;
	let repo: string;

	const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, env });
	const run = (cwd: string, ...args: string[]) => {
		const result = spawnSync('node', [script, ...args], { cwd, env, encoding: 'utf8' });
		return { status: result.status, output: result.stdout + result.stderr };
	};
	const write = (dir: string, file: string, text: string) => writeFileSync(join(dir, file), text);
	const stage = (dir: string, file: string, text: string) => {
		write(dir, file, text);
		git(dir, 'add', file);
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

	it('skips the bytes of a binary file', () => {
		stage(repo, 'image.bin', 'acme\0binary');

		const { status } = run(repo, '--staged');

		expect(status).toBe(0);
	});

	it('passes when the checkout has no term list', () => {
		rmSync(join(repo, '.private'), { recursive: true });
		stage(repo, 'notes.md', 'met the acme team\n');

		const { status, output } = run(repo, '--staged');

		expect({ status, output }).toEqual({ status: 0, output: '' });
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

	it('blocks a commit message body with a term and ignores comment lines', () => {
		write(repo, 'MSG', 'fix: tidy\n\nprep for acme\n');
		write(repo, 'MSG_COMMENT', 'fix: tidy\n\n# acme is mentioned only in a comment\n');

		const blocked = run(repo, '--commit-msg', 'MSG');
		const allowed = run(repo, '--commit-msg', 'MSG_COMMENT');

		expect(blocked.status).toBe(1);
		expect(blocked.output).toContain('MSG:3: "acme"');
		expect(allowed.status).toBe(0);
	});

	it('ignores the diff that git commit -v appends below the scissors line', () => {
		const message = [
			'docs: drop a name',
			'# ------------------------ >8 ------------------------',
			'-met the acme team'
		].join('\n');
		write(repo, 'MSG', message);

		const { status } = run(repo, '--commit-msg', 'MSG');

		expect(status).toBe(0);
	});
});
