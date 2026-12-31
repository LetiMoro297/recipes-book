import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { expect, it } from 'vitest';
import { isSharedDevice } from './device.ts';
import { tempDir } from './temp-dir.ts';

/** A throw-away project folder with the given settings file. */
function project(settings?: string) {
	const folder = tempDir();
	mkdirSync(join(folder, '.claude'));
	if (settings !== undefined) writeFileSync(join(folder, '.claude/settings.local.json'), settings);
	return folder;
}
const shared = JSON.stringify({ env: { RECIPES_DEVICE: 'shared' } });

it('takes the value of the environment, without reading the file', () => {
	expect(isSharedDevice(project('broken'), { RECIPES_DEVICE: 'shared' })).toBe(true);
});

it('reads the file of the checkout when the environment has no value', () => {
	expect(isSharedDevice(project(shared), {})).toBe(true);
	expect(isSharedDevice(project(shared), { RECIPES_DEVICE: '' })).toBe(true);
});

it('reads the file of the checkout from a worktree', () => {
	const main = project(shared);
	const gitdir = join(main, '.git/worktrees/other');
	mkdirSync(gitdir, { recursive: true });
	writeFileSync(join(gitdir, 'commondir'), '../..\n');
	const worktree = project('{}');
	writeFileSync(join(worktree, '.git'), `gitdir: ${resolve(gitdir)}\n`);
	expect(isSharedDevice(worktree, {})).toBe(true);
});

it('stops when the .git file of a worktree leads nowhere', () => {
	const worktree = project(shared);
	writeFileSync(join(worktree, '.git'), 'gitdir: nowhere\n');
	expect(() => isSharedDevice(worktree, {})).toThrow(resolve(worktree, '.git'));
});

it.each([undefined, '{}', '{ "env": {} }'])('is dedicated with the settings %j', (settings) => {
	expect(isSharedDevice(project(settings), {})).toBe(false);
});

it.each(['{', '[]', 'null', '{ "env": [] }'])('stops on the settings %j', (settings) => {
	const folder = project(settings);
	expect(() => isSharedDevice(folder, {})).toThrow(resolve(folder, '.claude/settings.local.json'));
});

it('stops on a settings file that cannot be read', () => {
	const folder = project(shared);
	const file = join(folder, '.claude/settings.local.json');
	chmodSync(file, 0o000);
	expect(() => isSharedDevice(folder, {})).toThrow(resolve(file));
});

it('stops on an unknown value, from either source', () => {
	expect(() => isSharedDevice(project(), { RECIPES_DEVICE: 'Shared' })).toThrow('RECIPES_DEVICE');
	const folder = project('{ "env": { "RECIPES_DEVICE": true } }');
	expect(() => isSharedDevice(folder, {})).toThrow('RECIPES_DEVICE');
});
