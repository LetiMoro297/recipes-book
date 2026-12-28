import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { expect, it, vi } from 'vitest';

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

it('keeps the README sections and indexes the documents that hold the rest', () => {
	const readme = read('README.md');
	for (const heading of ['Description', 'Stack', 'Setup and run', 'Documentation']) {
		expect(readme).toContain(`## ${heading}`);
	}
	for (const file of ['docs/conventions.md', 'docs/content.md', 'docs/manual-steps.md']) {
		expect(readme, file).toContain(`](${file})`);
		expect(existsSync(file), file).toBe(true);
	}
	for (const heading of ['Coding conventions', 'Content', 'Manual steps', 'Project checks']) {
		expect(readme).not.toMatch(new RegExp(`^## ${heading}$`, 'm'));
	}
});

it('gives the documents that hold the rest of the README their headings', () => {
	expect(read('docs/conventions.md')).toMatch(/^## Coding conventions$/m);
	expect(read('docs/conventions.md')).toMatch(/^## Project checks$/m);
	expect(read('docs/content.md')).toMatch(/^# Content$/m);
	expect(read('docs/manual-steps.md')).toMatch(/^# Manual steps$/m);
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

it('documents the git hooks, how npm ci installs them and that they are never bypassed', () => {
	const readme = read('README.md');
	expect(readme).toContain('npm ci --ignore-scripts');
	expect(readme).toContain('git commit --no-verify');
	const setup = readme.slice(
		readme.indexOf('## Setup and run'),
		readme.indexOf('## Documentation')
	);
	expect(setup).toContain('[`docs/manual-steps.md`](docs/manual-steps.md#git-hooks)');
	const manual = read('docs/manual-steps.md');
	expect(manual).toMatch(/^## Git hooks$/m);
	expect(manual).toContain('git clone . "$TMPDIR/hooks-check"');
	expect(manual).toContain('rm -rf "$TMPDIR/hooks-check" "$TMPDIR/hooks-check-wt"');
});

it('documents the CI workflow in docs/conventions.md', () => {
	expect(read('docs/conventions.md')).toContain('.github/workflows/ci.yml');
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

it('documents who runs the browser tests, why not agents in their sandbox, and how', () => {
	const checks = section('docs/conventions.md', 'Project checks');
	for (const said of [
		/CI runs them/,
		/only outside the agents' sandbox: by the human .* or by an agent only when the human asks, each time/,
		/Agents do not run them on their own/,
		/Chromium exits with .*Permission denied \(1100\)/,
		/WebKit hangs .*com\.apple\.hiservices-xpcservice/,
		/`npm run browsers:install`.*`npm run test:browser`/
	])
		expect(checks).toMatch(said);
});

it('keeps in the manual steps only what the browser tests do not check', () => {
	const manual = read('docs/manual-steps.md');
	expect(manual).toContain('check part of the browser behaviour; these steps check the rest');
	expect(manual).not.toMatch(
		/\*\*(Mouse|Home button|Unknown id|Open from the card index|Replace|Narrow screen)\*\*/
	);
	expect(manual).not.toMatch(
		/\*\*(Link to the full page|Click and Escape on a recipe page|Ingredient card first|Back with both)/
	);
	// The tests submit the wizard from the keyboard: the click stays a manual check.
	expect(section('docs/manual-steps.md', 'Aggiungi')).toMatch(
		/"Salva la ricetta" work with a click or tap/
	);
});

it('has no command to start or show the site, or to add from the terminal', () => {
	const { scripts } = JSON.parse(read('package.json'));
	for (const name of ['start', 'site', 'content:add', 'content:import'])
		expect(scripts[name]).toBeUndefined();
	for (const file of ['scripts/site.ts', 'scripts/add-content.ts'])
		expect(existsSync(file), file).toBe(false);
});

/** The text under a heading, up to the next one of level 2, with the line breaks as spaces. */
const section = (path: string, heading: string) =>
	read(path).split(`\n## ${heading}\n`)[1].split('\n## ')[0].replace(/\s+/g, ' ');

it('documents what the backup holds and leaves out, when it runs, and how to start and check it', () => {
	const content = section('docs/content.md', 'Backup');
	for (const said of [
		/Holds\*\*: every recipe \(with its `author`.*ingredient, the four lists and the photos.*`\.webp` and `\.jpg`/,
		/Leaves out\*\*: everything about accounts/,
		/every Monday/,
		/"Actions" > "Backup" > "Run workflow"/,
		/Check\*\*: the run is green and the branch `backup` holds the files/,
		/switches off the scheduled workflows of a public repository after 60 days without activity/,
		/Nothing imports it/
	])
		expect(content).toMatch(said);
	expect(read('README.md')).toContain('(docs/content.md#backup)');
	expect(section('docs/manual-steps.md', 'Backup')).toMatch(
		/reaches `master`.*"Run workflow".*the branch `backup` appears/
	);
});

it('documents npm run dev and none of the removed commands', () => {
	expect(section('README.md', 'Setup and run')).toMatch(
		/npm run dev # applies the migrations, loads the content once, then serves http:\/\/localhost:3000/
	);
	expect(read('docs/manual-steps.md')).toMatch(/adds a migration, run `npm run dev`/);
	const docs = readdirSync('docs', { recursive: true, encoding: 'utf8' })
		.filter((file) => file.endsWith('.md') && !/^(adr|agents)\//.test(file))
		.map((file) => `docs/${file}`);
	for (const file of ['README.md', ...docs])
		expect(read(file), file).not.toMatch(/npm start|npm run (site|content:add|content:import)/);
});

it('keeps the e2e tests in tests/e2e/, where Playwright runs them and they are type-checked', () => {
	const { stdout } = spawnSync('git', ['ls-files', '*.spec.ts'], { encoding: 'utf8' });
	for (const file of stdout.trim().split('\n')) expect(file).toMatch(/^tests\/e2e\//);
	expect(existsSync('e2e')).toBe(false);
	expect(read('playwright.config.ts')).toContain("testDir: 'tests/e2e'");
	expect(read('tsconfig.json')).toMatch(/"include": \[[^\]]*"tests\/e2e"/);
});
