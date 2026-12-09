import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const pkg = JSON.parse(read('package.json'));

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
});

it('runs only Prettier and ESLint in lint-staged', () => {
	const commands = JSON.stringify(pkg['lint-staged']);
	for (const tool of ['svelte-check', 'vitest', 'playwright']) {
		expect(commands).not.toContain(tool);
	}
});
