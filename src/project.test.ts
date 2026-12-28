import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { expect, it, vi } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

it('pins Node 26 in package.json and .nvmrc, and npm enforces it', () => {
	expect(JSON.parse(read('package.json')).engines.node).toBe('>=26 <27');
	expect(read('.nvmrc').trim()).toBe('26');
	expect(read('.npmrc')).toMatch(/^engine-strict=true$/m);
});

it('keeps the npm cache inside .cache/', () => {
	expect(read('.npmrc')).toMatch(/^cache=\.cache\/npm$/m);
});

it('git-ignores generated paths, caches, the database and worktrees', () => {
	const ignored = read('.gitignore').split('\n');
	for (const path of [
		'node_modules/',
		'build/',
		'.cloudflare/',
		'.cache/',
		'data/',
		'.worktrees/'
	]) {
		expect(ignored).toContain(path);
	}
});

it('keeps the photos in git: no ignore rule matches those of the synthetic data', () => {
	const { status } = spawnSync('git', [
		'check-ignore',
		'-q',
		'tests/fixtures/content/photos/recipes/pasta.webp'
	]);
	expect(status).toBe(1);
});

it('keeps no real content: content/ holds only the templates', () => {
	const tracked = (folder: string) =>
		spawnSync('git', ['ls-files', folder], { encoding: 'utf8' }).stdout.trim().split('\n');
	expect(tracked('content')).toEqual([
		'content/templates/ingredient.yaml',
		'content/templates/recipe.yaml'
	]);
	const fixtures = tracked('tests/fixtures/content').map((f) => f.split('/')[3]);
	expect(new Set(fixtures)).toEqual(
		new Set([
			'courses.yaml',
			'ingredient-categories.yaml',
			'ingredients',
			'photos',
			'recipes',
			'tools.yaml',
			'units.yaml'
		])
	);
});

it('makes ESLint and Prettier ignore the build output of the adapter', () => {
	for (const file of ['eslint.config.js', '.prettierignore'])
		expect(read(file), file).toContain('.cloudflare/');
});

it('has no script that deploys, logs in to Cloudflare or uses a remote database', () => {
	const scripts = Object.values(JSON.parse(read('package.json')).scripts as Record<string, string>);
	for (const command of scripts) expect(command).not.toMatch(/deploy|login|--remote|wrangler|cf /);
	expect(read('vite.config.ts')).toContain('remoteBindings: false');
	expect(read('src/lib/server/db/local.ts')).toContain('remoteBindings: false');
});

it('makes every tool that scans the project ignore .worktrees/', () => {
	for (const file of ['eslint.config.js', '.prettierignore', 'vite.config.ts', 'tsconfig.json']) {
		expect(read(file), file).toContain('.worktrees');
	}
});

it('makes Prettier ignore the content files, but not the code folders named content', () => {
	const ignored = read('.prettierignore').split('\n');
	expect(ignored).toContain('/content/');
	expect(ignored).toContain('/tests/fixtures/content/');
	expect(ignored).not.toContain('content/');
});

it('downloads and launches browsers only from their own commands, inside the repository', () => {
	const scripts = JSON.parse(read('package.json')).scripts as Record<string, string>;
	for (const [name, command] of Object.entries(scripts)) {
		expect(command, name).not.toMatch(/puppeteer|browsers install/);
		if (name !== 'browsers:install') expect(command, name).not.toContain('playwright install');
		if (name !== 'test:browser' && command.includes('playwright test'))
			expect(command, name).toBe('playwright test --project=e2e');
	}
	expect(scripts['browsers:install']).toContain('playwright install chromium webkit');
	for (const name of ['browsers:install', 'test:browser']) {
		expect(scripts[name]).toContain('PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright"');
		expect(scripts[name]).toContain('TMPDIR="$PWD/.cache/tmp"');
	}
	expect(scripts['test:browser']).toContain("--project='chromium-*' --project='webkit-*'");
	for (const file of readdirSync('scripts'))
		expect(read(`scripts/${file}`), file).not.toMatch(/['"]open['"]|playwright|puppeteer/);
});

it('runs the browser tests in both engines at both widths, on the synthetic data', () => {
	const config = read('playwright.config.ts');
	for (const said of [
		"['chromium', 'webkit']",
		'width: 360',
		'width: 1280',
		"testDir: 'tests/e2e/browser'",
		"CONTENT_PATH: 'tests/fixtures/content'",
		"PHOTOS_PATH: 'tests/fixtures/content/photos'"
	])
		expect(config).toContain(said);
});

it.each([
	['on GitHub', 'true', 2, 'retain-on-failure'],
	['in a local run', undefined, 0, 'off']
])('retries and traces only the browser tests %s', async (_, github, retries, trace) => {
	vi.stubEnv('GITHUB_ACTIONS', github);
	vi.resetModules();
	const { default: config } = await import('../playwright.config');
	vi.unstubAllEnvs();
	const [e2e, ...browsers] = config.projects!;
	expect(browsers).toHaveLength(4);
	for (const project of browsers) {
		expect(project.retries, project.name).toBe(retries);
		expect(project.use?.trace, project.name).toBe(trace);
	}
	for (const settings of [config, e2e]) {
		expect(settings.retries).toBeUndefined();
		expect(settings.use?.trace).toBeUndefined();
	}
});

it('has no command to start or show the site, or to add from the terminal', () => {
	const { scripts } = JSON.parse(read('package.json'));
	for (const name of ['start', 'site', 'content:add', 'content:import'])
		expect(scripts[name]).toBeUndefined();
	for (const file of ['scripts/site.ts', 'scripts/add-content.ts'])
		expect(existsSync(file), file).toBe(false);
});

it('keeps the e2e tests in tests/e2e/, where Playwright runs them and they are type-checked', () => {
	const { stdout } = spawnSync('git', ['ls-files', '*.spec.ts'], { encoding: 'utf8' });
	for (const file of stdout.trim().split('\n')) expect(file).toMatch(/^tests\/e2e\//);
	expect(existsSync('e2e')).toBe(false);
	expect(read('playwright.config.ts')).toContain("testDir: 'tests/e2e'");
	expect(read('tsconfig.json')).toMatch(/"include": \[[^\]]*"tests\/e2e"/);
});
