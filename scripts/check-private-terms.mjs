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
// would send. Each commit is checked whole-file like a staged one: every file it adds or changes,
// by name and full content, plus its message, author, and committer. Each commit is checked alone,
// so a term added in one commit and removed in a later one still blocks, since both commits get
// published. The pushed ref names and every annotated tag the push sends are checked too. A commit
// counts as published only once it is on the remote being pushed to; pushing to a bare URL checks
// everything the remote tip given by git does not hold. `git push --no-verify` skips pre-push, and
// PR titles and bodies never pass through git, so neither is checked.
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

/** @returns {{ mode: string, sha: string, file: string }[]} */
function rawEntries(args) {
	const fields = git([...args, '--raw', '--no-abbrev', '-z'])
		.toString()
		.split('\0');
	const entries = [];
	for (let i = 0; i < fields.length - 1;) {
		// ":<old mode> <new mode> <old sha> <new sha> <status>", then one path, or two for R and C
		const [, mode, , sha, status] = fields[i].split(' ');
		const pathCount = /^[RC]/.test(status) ? 2 : 1;
		entries.push({ mode, sha, file: fields[i + pathCount] });
		i += 1 + pathCount;
	}
	return entries;
}

// Names and full contents of the files a diff adds or changes, as "<file>: file name: ..." and
// "<file>:<line>: ..."
function fileHits(diffArgs, terms) {
	const report = [];
	for (const { mode, sha, file } of rawEntries([...diffArgs, '--diff-filter=ACMRT'])) {
		for (const { match } of findHits(file, terms))
			report.push(`${file}: file name: ${JSON.stringify(match)}`);
		if (mode === GITLINK) continue;
		// The recorded blob, not the working tree, holds the bytes the commit publishes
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
const COMMIT_DIFF = ['diff-tree', '-r', '--root', '-m', '--first-parent', '--no-commit-id'];

function hasCommit(sha) {
	try {
		execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], { stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
}

// Each annotated tag object from sha down to the object it finally points at, nested tags included
function peelTags(sha) {
	const tags = [];
	while (git(['cat-file', '-t', sha]).toString().trim() === 'tag') {
		const body = git(['cat-file', 'tag', sha]).toString();
		tags.push({ sha, body });
		sha = body.match(/^object (\S+)/)[1];
	}
	return { tags, target: sha };
}

/**
 * @param {string} refLines "<local ref> <local sha> <remote ref> <remote sha>" per line
 * @param {string | undefined} remote a configured remote's name, or undefined for a push to a URL
 */
function pushHits(refLines, remote, terms) {
	const report = [];
	const refs = new Set();
	const commits = new Set();
	for (const line of refLines.split('\n')) {
		const [localRef, local, remoteRef, remoteSha] = line.trim().split(' ');
		// A deletion publishes nothing
		if (!local || ZERO_SHA.test(local)) continue;
		refs.add(localRef).add(remoteRef);
		const { tags, target } = peelTags(local);
		for (const tag of tags) {
			for (const { match } of findHits(tag.body, terms))
				report.push(`${tag.sha.slice(0, 7)} tag: ${JSON.stringify(match)}`);
		}
		// A remote tip this clone has never fetched, as a force push can meet, has no range to diff.
		// Without a configured remote there are no tracking refs to trust, so everything is checked.
		const known = !ZERO_SHA.test(remoteSha) && hasCommit(remoteSha);
		const range = known
			? [`${remoteSha}..${target}`]
			: remote
				? [target, '--not', `--remotes=${remote}`]
				: [target];
		for (const sha of String(git(['rev-list', ...range])).split('\n')) {
			if (sha) commits.add(sha);
		}
	}
	for (const ref of refs) {
		for (const { match } of findHits(ref, terms))
			report.push(`${ref} ref name: ${JSON.stringify(match)}`);
	}
	for (const sha of commits) report.push(...commitHits(sha, terms));
	return report;
}

function commitHits(sha, terms) {
	const short = sha.slice(0, 7);
	const message = git(['log', '-1', '--format=%B', sha]).toString();
	const people = git(['log', '-1', '--format=%an%n%ae%n%cn%n%ce', sha]).toString();
	return [
		...findHits(message, terms).map(({ match }) => `message: ${JSON.stringify(match)}`),
		...findHits(people, terms).map(({ match }) => `author: ${JSON.stringify(match)}`),
		...fileHits([...COMMIT_DIFF, sha], terms)
	].map((hit) => `${short} ${hit}`);
}

// git passes "<remote> <url>", and the URL twice when the push names no configured remote
function configuredRemote(name) {
	return git(['remote']).toString().split('\n').includes(name) ? name : undefined;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const [mode, arg] = process.argv.slice(2);
	if (mode !== '--staged' && mode !== '--push' && !(mode === '--commit-msg' && arg)) {
		console.error('Usage: check-private-terms.mjs --staged | --commit-msg <file> | --push');
		process.exit(2);
	}
	let report;
	try {
		const terms = readTerms();
		if (!terms) process.exit(0);
		if (mode === '--staged') report = fileHits(['diff', '--cached'], terms);
		else if (mode === '--push')
			report = pushHits(readFileSync(0, 'utf8'), configuredRemote(arg), terms);
		else report = messageHits(arg, terms);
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
