#!/usr/bin/env node
// Blocks a commit whose staged files, file names, or message carry a term from the maintainer's
// private list. The list is private too, so it lives outside git at <main checkout>/.private/
// blocked-terms.txt, and without it (contributors, CI) the check passes.
//
// Usage: node scripts/check-private-terms.mjs --staged
//        node scripts/check-private-terms.mjs --commit-msg <file>
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LIST = path.join('.private', 'blocked-terms.txt');
// `git commit -v` appends the diff below this line and git drops it from the message. The diff
// shows removed lines too, so reading past it would block the commit that deletes a term.
const SCISSORS = /^# -+ >8 -+$/;

/**
 * One JavaScript regex source per line. Blank lines and `#` lines are skipped.
 * @param {string} text
 * @returns {RegExp[]}
 */
export function parseTerms(text) {
	const terms = [];
	text.split(/\r?\n/).forEach((raw, i) => {
		const source = raw.trim();
		if (!source || source.startsWith('#')) return;
		try {
			terms.push(new RegExp(source, 'iu'));
		} catch (error) {
			throw new Error(`${LIST} line ${i + 1}: invalid regex ${source}: ${error.message}`, {
				cause: error
			});
		}
	});
	return terms;
}

/**
 * @param {string} text
 * @param {RegExp[]} terms
 * @returns {{ line: number, match: string }[]}
 */
export function findHits(text, terms) {
	const hits = [];
	text.split(/\r?\n/).forEach((content, i) => {
		for (const term of terms) {
			const found = term.exec(content);
			if (found) hits.push({ line: i + 1, match: found[0] });
		}
	});
	return hits;
}

/** @param {string} text */
function commitMessageBody(text) {
	const lines = text.split(/\r?\n/);
	const end = lines.findIndex((line) => SCISSORS.test(line));
	// Blank out comment lines instead of dropping them so hit line numbers match the file
	return (end === -1 ? lines : lines.slice(0, end))
		.map((line) => (line.startsWith('#') ? '' : line))
		.join('\n');
}

function git(args) {
	return execFileSync('git', args, { maxBuffer: 256 * 1024 * 1024 });
}

// The common dir is the main checkout's .git even from a linked worktree, where the maintainer
// does most of the work, so every checkout reads the one list.
function readTerms() {
	const commonDir = path.resolve(git(['rev-parse', '--git-common-dir']).toString().trim());
	const file = path.join(path.dirname(commonDir), LIST);
	return existsSync(file) ? parseTerms(readFileSync(file, 'utf8')) : undefined;
}

function stagedHits(terms) {
	const paths = git(['diff', '--cached', '--name-only', '-z', '--diff-filter=ACMR'])
		.toString()
		.split('\0')
		.filter(Boolean);
	const report = [];
	for (const file of paths) {
		for (const { match } of findHits(file, terms)) report.push(`${file}: file name: "${match}"`);
		// The index, not the working tree, holds the bytes this commit records
		const blob = git(['show', `:${file}`]);
		if (blob.includes(0)) continue;
		for (const { line, match } of findHits(blob.toString('utf8'), terms))
			report.push(`${file}:${line}: "${match}"`);
	}
	return report;
}

function messageHits(file, terms) {
	return findHits(commitMessageBody(readFileSync(file, 'utf8')), terms).map(
		({ line, match }) => `${file}:${line}: "${match}"`
	);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const [mode, file] = process.argv.slice(2);
	if (mode !== '--staged' && !(mode === '--commit-msg' && file)) {
		console.error('Usage: check-private-terms.mjs --staged | --commit-msg <file>');
		process.exit(2);
	}
	const terms = readTerms();
	if (!terms) process.exit(0);
	const report = mode === '--staged' ? stagedHits(terms) : messageHits(file, terms);
	if (report.length > 0) {
		console.error('\nPrivate terms found:\n');
		for (const line of report) console.error(`  ${line}`);
		console.error('\nRemove or reword each one above, then commit again.\n');
		process.exit(1);
	}
}
