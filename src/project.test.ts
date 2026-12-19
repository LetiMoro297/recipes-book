import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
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

it('keeps the photos in git: no ignore rule matches content/photos', () => {
	const { status } = spawnSync('git', ['check-ignore', '-q', 'content/photos/recipes/pasta.webp']);
	expect(status).toBe(1);
});

it('documents every section in the README', () => {
	const readme = read('README.md');
	for (const heading of [
		'Description',
		'Stack',
		'Coding conventions',
		'Setup and run',
		'Content',
		'Manual steps',
		'Project checks'
	]) {
		expect(readme).toContain(`## ${heading}`);
	}
});

it('makes every tool that scans the project ignore .worktrees/', () => {
	for (const file of ['eslint.config.js', '.prettierignore', 'vite.config.ts', 'tsconfig.json']) {
		expect(read(file), file).toContain('.worktrees');
	}
});

it('documents the git hooks, how npm ci installs them and that they are never bypassed', () => {
	const readme = read('README.md');
	expect(readme).toContain('### Git hooks');
	expect(readme).toContain('npm ci --ignore-scripts');
	expect(readme).toContain('git commit --no-verify');
	expect(readme).toContain('git clone . "$TMPDIR/hooks-check"');
	expect(readme).toContain('rm -rf "$TMPDIR/hooks-check" "$TMPDIR/hooks-check-wt"');
});

it('documents the CI workflow in the README', () => {
	expect(readFileSync('README.md', 'utf8')).toContain('.github/workflows/ci.yml');
});

it('makes Prettier ignore the hand-written content', () => {
	expect(read('.prettierignore').split('\n')).toContain('content/');
});

it('installs no browser and launches one only from scripts/site.ts, through open', () => {
	const scripts = Object.values(JSON.parse(read('package.json')).scripts as Record<string, string>);
	for (const command of scripts)
		expect(command).not.toMatch(/playwright install|puppeteer|browsers install/);
	const launchers = readdirSync('scripts').filter((file) =>
		/['"]open['"]/.test(read(`scripts/${file}`))
	);
	expect(launchers).toEqual(['site.ts']);
	expect(read('scripts/site.ts')).toMatch(/spawnSync\('open'/);
});
