#!/usr/bin/env node
// Blocks a commit whose staged files, file names, or message carry a term from the maintainer's
// private list. The list is private too, so it lives outside git at <main checkout>/.private/
// blocked-terms.txt, and without .private (contributors, CI) the check passes. A .private that
// exists but whose list cannot be read, such as a dangling link to an unmounted drive, fails.
//
// The whole staged file is scanned, not just the changed lines, so editing any file that still
// holds a term is blocked until the term goes. The whole message file is scanned too, `#` lines
// and the diff `git commit -v` adds included, because `git commit -m` and `-F` keep both. The
// report prints each matched text on the local terminal.
//
// pre-commit, pre-merge-commit, and commit-msg run it. Rebase, cherry-pick, and --no-verify
// skip those hooks, so commits made that way are not checked.
//
// Usage: node scripts/check-private-terms.mjs --staged
//        node scripts/check-private-terms.mjs --commit-msg <file>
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
function stagedEntries() {
	const fields = git(['diff', '--cached', '--raw', '--no-abbrev', '-z', '--diff-filter=ACMR'])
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

function stagedHits(terms) {
	const report = [];
	for (const { mode, sha, file } of stagedEntries()) {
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const [mode, file] = process.argv.slice(2);
	if (mode !== '--staged' && !(mode === '--commit-msg' && file)) {
		console.error('Usage: check-private-terms.mjs --staged | --commit-msg <file>');
		process.exit(2);
	}
	let report;
	try {
		const terms = readTerms();
		if (!terms) process.exit(0);
		report = mode === '--staged' ? stagedHits(terms) : messageHits(file, terms);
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
