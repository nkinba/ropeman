import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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

describe('check-private-terms --push', () => {
	const ZERO = '0'.repeat(40);
	let root: string;
	let remote: string;
	let repo: string;

	const git = (cwd: string, ...args: string[]) =>
		execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
	const commit = (file: string, data: string | Buffer, message = `edit ${file}`) => {
		writeFileSync(join(repo, file), data);
		git(repo, 'add', file);
		git(repo, 'commit', '-q', '--no-verify', '-m', message);
		return git(repo, 'rev-parse', 'HEAD');
	};
	const remoteTip = (branch: string) => {
		const line = git(repo, 'ls-remote', 'origin', `refs/heads/${branch}`);
		return line ? line.split('\t')[0] : ZERO;
	};
	const refLine = (branch: string, localSha = git(repo, 'rev-parse', branch)) =>
		`refs/heads/${branch} ${localSha} refs/heads/${branch} ${remoteTip(branch)}\n`;
	const runPush = (input: string, ...remoteArgs: string[]) => {
		const args = remoteArgs.length > 0 ? remoteArgs : ['origin', remote];
		const result = spawnSync('node', [script, '--push', ...args], {
			cwd: repo,
			env,
			input,
			encoding: 'utf8'
		});
		return { status: result.status, output: result.stdout + result.stderr };
	};

	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), 'private-terms-push-'));
		remote = join(root, 'remote.git');
		repo = join(root, 'repo');
		git(root, 'init', '-q', '--bare', '-b', 'main', remote);
		mkdirSync(repo);
		git(repo, 'init', '-q', '-b', 'main');
		git(repo, 'config', 'user.name', 'Test');
		git(repo, 'config', 'user.email', 'test@example.com');
		git(repo, 'config', 'commit.gpgsign', 'false');
		git(repo, 'remote', 'add', 'origin', remote);
		commit('README.md', 'hello\n', 'init');
		git(repo, 'push', '-q', 'origin', 'main');
		git(repo, 'switch', '-q', '-c', 'feature');
		mkdirSync(join(repo, '.private'));
		writeFileSync(join(repo, '.private/blocked-terms.txt'), '# private\nacme\n');
	});

	afterEach(() => {
		rmSync(root, { recursive: true, force: true });
	});

	it('refuses a real git push of a --no-verify commit that adds a term', () => {
		const hooks = join(root, 'hooks');
		mkdirSync(hooks);
		writeFileSync(join(hooks, 'pre-push'), `#!/bin/sh\nexec node "${script}" --push "$@"\n`);
		chmodSync(join(hooks, 'pre-push'), 0o755);
		git(repo, 'config', 'core.hooksPath', hooks);
		const sha = commit('notes.md', 'intro\nmet the acme team\n');

		const result = spawnSync('git', ['push', 'origin', 'feature'], {
			cwd: repo,
			env,
			encoding: 'utf8'
		});

		expect(result.status).not.toBe(0);
		expect(result.stderr).toContain(`${sha.slice(0, 7)} notes.md:2: "acme"`);
		expect(remoteTip('feature')).toBe(ZERO);
	});

	it('blocks a term that only the commit message carries', () => {
		const sha = commit('notes.md', 'clean\n', 'docs: prep for acme');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} message: "acme"`);
	});

	it('blocks a term added in one pushed commit and removed in the next', () => {
		const added = commit('notes.md', 'met the acme team\n');
		commit('notes.md', 'met the team\n');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${added.slice(0, 7)} notes.md:1: "acme"`);
	});

	it('blocks a cherry-picked commit that carries a term', () => {
		git(repo, 'switch', '-q', '-c', 'side');
		const original = commit('notes.md', 'met the acme team\n');
		git(repo, 'switch', '-q', 'feature');
		git(repo, 'cherry-pick', original);
		const picked = git(repo, 'rev-parse', 'HEAD');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${picked.slice(0, 7)} notes.md:1: "acme"`);
	});

	it('blocks a rebased commit whose conflict resolution adds a term', () => {
		commit('README.md', 'hello from feature\n');
		git(repo, 'switch', '-q', 'main');
		commit('README.md', 'hello from main\n');
		git(repo, 'switch', '-q', 'feature');
		spawnSync('git', ['rebase', 'main'], { cwd: repo, env });
		writeFileSync(join(repo, 'README.md'), 'hello from acme\n');
		git(repo, 'add', 'README.md');
		execFileSync('git', ['rebase', '--continue'], {
			cwd: repo,
			env: { ...env, GIT_EDITOR: 'true' },
			stdio: 'ignore'
		});
		const rebased = git(repo, 'rev-parse', 'HEAD');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${rebased.slice(0, 7)} README.md:1: "acme"`);
	});

	it('blocks a merge commit whose resolution adds a term', () => {
		commit('feature.md', 'feature work\n');
		git(repo, 'push', '-q', 'origin', 'feature');
		git(repo, 'switch', '-q', 'main');
		commit('main.md', 'main work\n');
		git(repo, 'push', '-q', 'origin', 'main');
		git(repo, 'merge', '-q', '--no-ff', '--no-commit', 'feature');
		writeFileSync(join(repo, 'main.md'), 'main work\nresolved for acme\n');
		git(repo, 'add', 'main.md');
		git(repo, 'commit', '-q', '--no-verify', '-m', 'merge feature');
		const merge = git(repo, 'rev-parse', 'HEAD');

		const { status, output } = runPush(refLine('main'));

		expect(status).toBe(1);
		expect(output).toContain(`${merge.slice(0, 7)} main.md:2: "acme"`);
	});

	it('blocks a binary file whose name carries a term', () => {
		const sha = commit('acme-logo.png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0]));

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} acme-logo.png: file name: "acme"`);
	});

	it('blocks a term in a UTF-16 file, which git diffs as binary', () => {
		const utf16 = Buffer.concat([
			Buffer.from([0xff, 0xfe]),
			Buffer.from('met the acme team\n', 'utf16le')
		]);
		const sha = commit('notes.txt', utf16);

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} notes.txt:1: "acme"`);
	});

	it('blocks a file listed after a type change in the same commit', () => {
		rmSync(join(repo, 'README.md'));
		symlinkSync('elsewhere', join(repo, 'README.md'));
		writeFileSync(join(repo, 'zz.md'), 'met the acme team\n');
		git(repo, 'add', 'README.md', 'zz.md');
		git(repo, 'commit', '-q', '--no-verify', '-m', 'link the readme');
		const sha = git(repo, 'rev-parse', 'HEAD');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} zz.md:1: "acme"`);
	});

	it('blocks a multi-line term completed by a line the commit adds', () => {
		writeFileSync(join(repo, '.private/blocked-terms.txt'), 'samsung\\s+electronics\n');
		commit('notes.md', 'met samsung\n');
		git(repo, 'push', '-q', 'origin', 'feature');
		const sha = commit('notes.md', 'met samsung\nelectronics today\n');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} notes.md:1: "samsung\\nelectronics"`);
	});

	it('blocks an edit to a file that still holds a term the remote already has', () => {
		commit('notes.md', 'met the acme team\n');
		git(repo, 'push', '-q', 'origin', 'feature');
		const sha = commit('notes.md', 'met the acme team\nand more\n');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} notes.md:1: "acme"`);
	});

	it('blocks an annotated tag whose message carries a term', () => {
		git(repo, 'tag', '-a', 'v1', '-m', 'release for acme');
		const tag = git(repo, 'rev-parse', 'v1');

		const { status, output } = runPush(`refs/tags/v1 ${tag} refs/tags/v1 ${ZERO}\n`);

		expect(status).toBe(1);
		expect(output).toContain(`${tag.slice(0, 7)} tag: "acme"`);
	});

	it('blocks a nested tag whose inner tag carries a term', () => {
		git(repo, 'tag', '-a', 'inner', '-m', 'release for acme');
		git(repo, '-c', 'advice.nestedTag=false', 'tag', '-a', 'outer', '-m', 'release', 'inner');
		const inner = git(repo, 'rev-parse', 'inner');
		const outer = git(repo, 'rev-parse', 'outer');

		const { status, output } = runPush(`refs/tags/outer ${outer} refs/tags/outer ${ZERO}\n`);

		expect(status).toBe(1);
		expect(output).toContain(`${inner.slice(0, 7)} tag: "acme"`);
	});

	it('blocks a commit already on one remote when it goes to another as a new branch', () => {
		const backup = join(root, 'backup.git');
		git(root, 'init', '-q', '--bare', '-b', 'main', backup);
		git(repo, 'remote', 'add', 'backup', backup);
		const sha = commit('notes.md', 'met the acme team\n');
		git(repo, 'push', '-q', 'origin', 'feature');

		const { status, output } = runPush(
			`refs/heads/feature ${sha} refs/heads/feature ${ZERO}\n`,
			'backup',
			backup
		);

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} notes.md:1: "acme"`);
	});

	it('checks every commit of a push to a URL with no configured remote', () => {
		const mirror = join(root, 'mirror.git');
		git(root, 'init', '-q', '--bare', '-b', 'main', mirror);
		const sha = commit('notes.md', 'met the acme team\n');
		git(repo, 'push', '-q', 'origin', 'feature');

		const { status, output } = runPush(
			`refs/heads/feature ${sha} refs/heads/feature ${ZERO}\n`,
			mirror,
			mirror
		);

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} notes.md:1: "acme"`);
	});

	it('blocks a commit whose author name carries a term', () => {
		writeFileSync(join(repo, 'notes.md'), 'clean\n');
		git(repo, 'add', 'notes.md');
		git(repo, 'commit', '-q', '--no-verify', '--author', 'Acme Bot <bot@example.com>', '-m', 'x');
		const sha = git(repo, 'rev-parse', 'HEAD');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output).toContain(`${sha.slice(0, 7)} author: "Acme"`);
	});

	it('blocks a pushed branch whose name carries a term', () => {
		git(repo, 'switch', '-q', '-c', 'acme-prep');
		commit('notes.md', 'clean\n');

		const { status, output } = runPush(refLine('acme-prep'));

		expect(status).toBe(1);
		expect(output).toContain('refs/heads/acme-prep ref name: "acme"');
	});

	it('passes a clean push', () => {
		commit('notes.md', 'met the team\n');

		const result = runPush(refLine('feature'));

		expect(result).toEqual({ status: 0, output: '' });
	});

	it('passes a branch deletion', () => {
		commit('notes.md', 'met the team\n');
		git(repo, 'push', '-q', 'origin', 'feature');

		const result = runPush(`(delete) ${ZERO} refs/heads/feature ${remoteTip('feature')}\n`);

		expect(result).toEqual({ status: 0, output: '' });
	});

	it('does not recheck commits the remote already has', () => {
		commit('notes.md', 'met the acme team\n');
		git(repo, 'push', '-q', 'origin', 'feature');
		commit('other.md', 'clean\n');

		const result = runPush(refLine('feature'));

		expect(result).toEqual({ status: 0, output: '' });
	});

	it('does not recheck what a new branch shares with a remote branch', () => {
		git(repo, 'switch', '-q', 'main');
		commit('notes.md', 'met the acme team\n');
		git(repo, 'push', '-q', 'origin', 'main');
		git(repo, 'switch', '-q', '-c', 'fresh');
		commit('other.md', 'clean\n');

		const result = runPush(refLine('fresh'));

		expect(result).toEqual({ status: 0, output: '' });
	});

	it('passes a commit that deletes a file whose name carries a term', () => {
		commit('acme-prep.md', 'clean\n');
		git(repo, 'push', '-q', 'origin', 'feature');
		git(repo, 'rm', '-q', 'acme-prep.md');
		git(repo, 'commit', '-q', '--no-verify', '-m', 'drop the prep file');

		const result = runPush(refLine('feature'));

		expect(result).toEqual({ status: 0, output: '' });
	});

	it('passes when the checkout has no term list', () => {
		rmSync(join(repo, '.private'), { recursive: true });
		commit('notes.md', 'met the acme team\n');

		const result = runPush(refLine('feature'));

		expect(result).toEqual({ status: 0, output: '' });
	});

	it('fails in one line when the list holds an invalid regex', () => {
		writeFileSync(join(repo, '.private/blocked-terms.txt'), 'foo(bar\n');
		commit('notes.md', 'clean\n');

		const { status, output } = runPush(refLine('feature'));

		expect(status).toBe(1);
		expect(output.trim().split('\n')).toHaveLength(1);
		expect(output).toContain('line 1');
	});
});
