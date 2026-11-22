#!/usr/bin/env node
// Blocks a commit whose staged files, file names, or message carry a term from the maintainer's
// private list, and a push that would publish such a commit. The list is private too, so it lives
// outside git at <main checkout>/.private/blocked-terms.txt, and without .private (contributors,
// CI) the check passes. A .private that exists but whose list cannot be read, such as a dangling
// link to an unmounted drive, fails.
//
// The whole staged file is scanned, not just the changed lines, so editing any file that still
// holds a term is blocked until the term goes. The whole message file is scanned too, `#` lines
// and the diff `git commit -v` adds included, because `git commit -m` and `-F` keep both. The
// report prints each matched text on the local terminal.
//
// pre-commit, pre-merge-commit, and commit-msg run it on each commit. Rebase, cherry-pick, and
// `git commit --no-verify` skip those hooks, so pre-push runs it again on every commit the push
// would send: its full message, the names of the files it adds or changes, and the lines it adds.
// Each commit is checked alone, so a term added in one commit and removed in a later one still
// blocks, since both commits get published. `git push --no-verify` skips pre-push, and PR titles
// and bodies never pass through git, so neither is checked.
//
// Usage: node scripts/check-private-terms.mjs --staged
//        node scripts/check-private-terms.mjs --commit-msg <file>
//        node scripts/check-private-terms.mjs --push [<remote> <url>]   (ref lines on stdin)
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PRIVATE_DIR = '.private';
const LIST_NAME = 'blocked-terms.txt';
const GITLINK = '160000';
// git calls a blob binary when a NUL shows up this early
const BINARY_PROBE = 8000;

/**
 * One JavaScript regex source per line. Blank lines and `#` lines are skipped.
 * @param {string} text
 * @returns {RegExp[]}
 */
export function parseTerms(text) {
	const terms = [];
	text.split(/\r?\n/).forEach((raw, i) => {
		const source = raw.trim().normalize('NFC');
		if (!source || source.startsWith('#')) return;
		let term;
		try {
			term = new RegExp(source, 'gimu');
		} catch (error) {
			throw new Error(`line ${i + 1}: invalid regex ${source}: ${error.message}`, { cause: error });
		}
		if (new RegExp(source, 'iu').test('')) {
			throw new Error(`line ${i + 1}: ${source} matches the empty string`);
		}
		terms.push(term);
	});
	return terms;
}

/**
 * @param {string} text
 * @param {RegExp[]} terms
 * @returns {{ line: number, match: string }[]}
 */
export function findHits(text, terms) {
	const normalized = text.normalize('NFC');
	const hits = [];
	for (const term of terms) {
		for (const found of normalized.matchAll(term)) {
			const line = normalized.slice(0, found.index).split('\n').length;
			hits.push({ line, match: found[0] });
		}
	}
	return hits.sort((a, b) => a.line - b.line);
}

/** @param {Buffer} blob */
function decodeText(blob) {
	if (blob[0] === 0xff && blob[1] === 0xfe) return new TextDecoder('utf-16le').decode(blob);
	if (blob[0] === 0xfe && blob[1] === 0xff) return new TextDecoder('utf-16be').decode(blob);
	if (blob.subarray(0, BINARY_PROBE).includes(0)) return undefined;
	return blob.toString('utf8');
}

function git(args) {
	return execFileSync('git', args, { maxBuffer: 256 * 1024 * 1024 });
}

// The common dir is the main checkout's .git even from a linked worktree, where the maintainer
// does most of the work, so every checkout reads the one list.
function readTerms() {
	const commonDir = path.resolve(git(['rev-parse', '--git-common-dir']).toString().trim());
	const dir = path.join(path.dirname(commonDir), PRIVATE_DIR);
	try {
		lstatSync(dir);
	} catch (error) {
		if (error.code === 'ENOENT') return undefined;
		throw error;
	}
	const file = path.join(dir, LIST_NAME);
	let terms;
	try {
		terms = parseTerms(readFileSync(file, 'utf8'));
	} catch (error) {
		throw new Error(`${file}: ${error.message}`, { cause: error });
	}
	if (terms.length === 0) throw new Error(`${file}: the list has no terms`);
	return terms;
}

/** @returns {{ mode: string, sha: string, status: string, file: string }[]} */
function rawEntries(args) {
	const fields = git([...args, '--raw', '--no-abbrev', '-z'])
		.toString()
		.split('\0');
	const entries = [];
	for (let i = 0; i < fields.length - 1;) {
		// ":<old mode> <new mode> <old sha> <new sha> <status>", then one path, or two for R and C
		const [, mode, , sha, status] = fields[i].split(' ');
		const pathCount = /^[RC]/.test(status) ? 2 : 1;
		entries.push({ mode, sha, status, file: fields[i + pathCount] });
		i += 1 + pathCount;
	}
	return entries;
}

function stagedHits(terms) {
	const report = [];
	for (const { mode, sha, file } of rawEntries(['diff', '--cached', '--diff-filter=ACMR'])) {
		for (const { match } of findHits(file, terms))
			report.push(`${file}: file name: ${JSON.stringify(match)}`);
		if (mode === GITLINK) continue;
		// The index, not the working tree, holds the bytes this commit records
		const text = decodeText(git(['cat-file', 'blob', sha]));
		if (text === undefined) continue;
		for (const { line, match } of findHits(text, terms))
			report.push(`${file}:${line}: ${JSON.stringify(match)}`);
	}
	return report;
}

function messageHits(file, terms) {
	return findHits(readFileSync(file, 'utf8'), terms).map(
		({ line, match }) => `${file}:${line}: ${JSON.stringify(match)}`
	);
}

const ZERO_SHA = /^0+$/;
// Without -M, a commit's diff never pairs a rename, so each file has one path and the raw list and
// the patch list the same files in the same order
const COMMIT_DIFF = ['diff-tree', '-r', '--root', '-m', '--first-parent', '--no-commit-id'];

// ref lines are "<local ref> <local sha> <remote ref> <remote sha>"
function pushedCommits(refLines) {
	const commits = new Set();
	for (const line of refLines.split('\n')) {
		const [, local, , remote] = line.trim().split(' ');
		if (!local || ZERO_SHA.test(local)) continue;
		// A remote tip this clone has never fetched, as a force push can meet, has no range to diff
		const known = !ZERO_SHA.test(remote) && hasCommit(remote);
		const range = known ? [`${remote}..${local}`] : [local, '--not', '--remotes'];
		for (const sha of String(git(['rev-list', ...range])).split('\n')) {
			if (sha) commits.add(sha);
		}
	}
	return commits;
}

function hasCommit(sha) {
	try {
		execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], { stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
}

/** @returns {{ added: string[], binary: boolean }[]} one entry per file, in diff order */
function addedLines(patch) {
	const files = [];
	// Before a file's first @@, a + line is its "+++" header; after it, every + line is added text
	let inHunk = false;
	for (const line of patch.split('\n')) {
		if (line.startsWith('diff --git ')) {
			files.push({ added: [], binary: false });
			inHunk = false;
		} else if (line.startsWith('@@')) inHunk = true;
		else if (inHunk && line.startsWith('+')) files.at(-1).added.push(line.slice(1));
		else if (!inHunk && line.startsWith('Binary files ')) files.at(-1).binary = true;
	}
	return files;
}

function commitHits(sha, terms) {
	const short = sha.slice(0, 7);
	const message = git(['log', '-1', '--format=%B', sha]).toString();
	const report = findHits(message, terms).map(
		({ match }) => `${short} message: ${JSON.stringify(match)}`
	);
	const patch = git([
		...COMMIT_DIFF,
		'-p',
		'-U0',
		'--no-color',
		'--no-ext-diff',
		'--src-prefix=a/',
		'--dst-prefix=b/',
		sha
	]).toString();
	const files = addedLines(patch);
	rawEntries([...COMMIT_DIFF, sha]).forEach(({ mode, sha: blob, status, file }, i) => {
		if (status === 'D') return;
		for (const { match } of findHits(file, terms))
			report.push(`${short} ${file}: file name: ${JSON.stringify(match)}`);
		if (mode === GITLINK) return;
		const { added, binary } = files[i];
		// git calls UTF-16 binary, which decodeText still reads as text
		const text = binary ? decodeText(git(['cat-file', 'blob', blob])) : added.join('\n');
		if (text === undefined) return;
		for (const { match } of findHits(text, terms))
			report.push(`${short} ${file}: ${JSON.stringify(match)}`);
	});
	return report;
}

function pushHits(terms) {
	return [...pushedCommits(readFileSync(0, 'utf8'))].flatMap((sha) => commitHits(sha, terms));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const [mode, file] = process.argv.slice(2);
	if (mode !== '--staged' && mode !== '--push' && !(mode === '--commit-msg' && file)) {
		console.error('Usage: check-private-terms.mjs --staged | --commit-msg <file> | --push');
		process.exit(2);
	}
	let report;
	try {
		const terms = readTerms();
		if (!terms) process.exit(0);
		if (mode === '--staged') report = stagedHits(terms);
		else if (mode === '--push') report = pushHits(terms);
		else report = messageHits(file, terms);
	} catch (error) {
		console.error(`check-private-terms: ${error.message}`);
		process.exit(1);
	}
	if (report.length > 0) {
		console.error('\nPrivate terms found:\n');
		for (const line of report) console.error(`  ${line}`);
		console.error('\nRemove or reword each one above, then commit again.\n');
		process.exit(1);
	}
}
