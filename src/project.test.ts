import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

it('pins Node 26 in package.json and .nvmrc, and npm enforces it', () => {
	expect(JSON.parse(read('package.json')).engines.node).toBe('>=26 <27');
	expect(read('.nvmrc').trim()).toBe('26');
	expect(read('.npmrc')).toMatch(/^engine-strict=true$/m);
});

it('keeps npm cache and node-gyp headers inside .cache/', () => {
	expect(read('.npmrc')).toMatch(/^cache=\.cache\/npm$/m);
	expect(read('.npmrc')).toMatch(/^devdir=\.cache\/node-gyp$/m);
});

it('git-ignores generated paths, caches, the database and worktrees', () => {
	const ignored = read('.gitignore').split('\n');
	for (const path of ['node_modules/', 'build/', '.cache/', 'data/', '.worktrees/']) {
		expect(ignored).toContain(path);
	}
});

it('documents every section in the README', () => {
	const readme = read('README.md');
	for (const heading of [
		'Stack',
		'Coding conventions',
		'Setup and run',
		'Manual steps',
		'Project checks'
	]) {
		expect(readme).toContain(`## ${heading}`);
	}
});
