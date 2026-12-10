import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const pkg = JSON.parse(read('package.json'));
const hooks = ['pre-commit', 'commit-msg'];

it('ships executable hook scripts with a shell shebang', () => {
	for (const hook of hooks) {
		expect(read(`.githooks/${hook}`).startsWith('#!/bin/sh\n'), hook).toBe(true);
		expect(statSync(join(root, '.githooks', hook)).mode & 0o111, hook).not.toBe(0);
	}
});

it('points core.hooksPath to .githooks from the prepare script', () => {
	expect(pkg.scripts.prepare).toContain('git config --local core.hooksPath .githooks');
});

it('refuses the commit and says to run npm ci when the dependencies are missing', () => {
	const dir = mkdtempSync(join(tmpdir(), 'githooks-'));
	try {
		for (const hook of hooks) {
			const result = spawnSync(join(root, '.githooks', hook), [join(dir, 'COMMIT_EDITMSG')], {
				cwd: dir,
				encoding: 'utf8'
			});
			expect(result.status, hook).not.toBe(0);
			expect(result.stderr, hook).toContain('npm ci');
		}
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

const commitlint = (message: string) =>
	spawnSync(join(root, 'node_modules/.bin/commitlint'), {
		cwd: root,
		input: message,
		encoding: 'utf8'
	});

it('does not use husky', () => {
	expect(Object.keys({ ...pkg.devDependencies, ...pkg.dependencies })).not.toContain('husky');
});

it('accepts Conventional Commits and git merge messages, and rejects the rest', () => {
	expect(commitlint('feat: x').status).toBe(0);
	expect(commitlint('fix(scope): x').status).toBe(0);
	expect(commitlint("Merge branch 'x'").status).toBe(0);

	const rejected = commitlint('added some hooks');
	expect(rejected.status).not.toBe(0);
	expect(rejected.stdout + rejected.stderr).toContain('type-empty');
}, 30_000);

it('runs only Prettier and ESLint in lint-staged', () => {
	const commands = JSON.stringify(pkg['lint-staged']);
	for (const tool of ['svelte-check', 'vitest', 'playwright']) {
		expect(commands).not.toContain(tool);
	}
});
