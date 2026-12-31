import { readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

/**
 * Whether the computer is shared with other projects (`RECIPES_DEVICE=shared`) or dedicated to this one (no value).
 * The environment wins; else the project checkout's `.claude/settings.local.json` says. A doubt throws.
 */
export function isSharedDevice(folder = '.', env: NodeJS.ProcessEnv = process.env): boolean {
	if (env.RECIPES_DEVICE) return isShared(env.RECIPES_DEVICE, 'in the environment');

	const file = join(checkout(resolve(folder)), '.claude/settings.local.json');
	let settings: unknown;
	try {
		settings = JSON.parse(readFileSync(file, 'utf8'));
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
		throw doubt(`Cannot read ${file}: ${(error as Error).message}`);
	}
	if (!isObject(settings) || (settings.env !== undefined && !isObject(settings.env)))
		throw doubt(`${file} is not a JSON object, or its "env" is not an object.`);
	const value = (settings.env as Record<string, unknown> | undefined)?.RECIPES_DEVICE;
	return value === undefined ? false : isShared(value, `in ${file}`);
}

function isShared(value: unknown, where: string): true {
	if (value !== 'shared')
		throw doubt(`RECIPES_DEVICE ${where} is ${JSON.stringify(value)}: the only value is "shared".`);
	return true;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const doubt = (problem: string) =>
	new Error(`${problem} Fix it, or set RECIPES_DEVICE=shared in the environment.`);

/** The project checkout of the folder. In a worktree `.git` is a file that leads to it. */
function checkout(folder: string) {
	const git = join(folder, '.git');
	if (!statSync(git, { throwIfNoEntry: false })?.isFile()) return folder;
	try {
		const [, path] = /^gitdir: (.+)/.exec(readFileSync(git, 'utf8'))!;
		const gitdir = resolve(folder, path);
		return dirname(resolve(gitdir, readFileSync(join(gitdir, 'commondir'), 'utf8').trim()));
	} catch {
		throw doubt(`Cannot find the project checkout from ${git}.`);
	}
}
