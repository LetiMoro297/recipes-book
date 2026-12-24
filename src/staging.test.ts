import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { tempDir } from './lib/server/db/temp-dir.ts';

type Step = {
	name?: string;
	uses?: string;
	run?: string;
	if?: string;
	env?: Record<string, string>;
};
type Job = { needs?: string; if?: string; env?: Record<string, string>; steps: Step[] };

const text = readFileSync('.github/workflows/staging.yml', 'utf8');
const workflow = parse(text) as {
	on: unknown;
	permissions: unknown;
	concurrency: unknown;
	jobs: { branch: Job; checks: Job; deploy: Job };
};
const { branch, checks, deploy } = workflow.jobs;
const step = (name: string) => [...checks.steps, ...deploy.steps].find((s) => s.name === name)!;

const settings = [
	'CLOUDFLARE_API_TOKEN',
	'CLOUDFLARE_ACCOUNT_ID',
	'STAGING_D1_DATABASE_ID',
	'D1_DATABASE_ID',
	'GOOGLE_CLIENT_ID',
	'GOOGLE_CLIENT_SECRET',
	'OWNER_EMAIL'
];
const values = Object.fromEntries(settings.map((name, i) => [name, `value-${i}$x`]));
/** Runs the script of a step as GitHub does. */
const run = (script: string, env: Record<string, string>) =>
	spawnSync('bash', ['-e', '-c', script], {
		env: { PATH: process.env.PATH, ...env },
		encoding: 'utf8'
	});
const secret = (name: string) => `\${{ secrets.${name} }}`;

describe('docs/manual-steps.md, "Staging site"', () => {
	it('Complete list', () => {
		const section = readFileSync('docs/manual-steps.md', 'utf8')
			.split('\n## Staging site\n')[1]
			.split('\n## ')[0];
		// In the order the human does them.
		const items = [
			/\*\*Database\.\*\*[\s\S]*?`recipes-book-staging`/,
			/`STAGING_D1_DATABASE_ID`[\s\S]*?reused/,
			...settings.filter((n) => !n.startsWith('STAGING')).map((n) => new RegExp(`\`${n}\``)),
			/redirect URI[\s\S]*?recipes-book-staging\.<subdomain>\.workers\.dev\/accesso\/google/,
			/\*\*First run\.\*\* Push `develop`/,
			/\*\*First sign-in\.\*\*/,
			/Re-run all jobs[\s\S]*?still there/,
			/\*\*Reset the data\.\*\*[\s\S]*?on the branch `develop`/,
			/deletes everything/,
			/only once the workflow is on `master`/,
			/no backup/
		];
		let rest = section;
		for (const item of items) {
			const found = item.exec(rest);
			expect(found, `${item}`).not.toBeNull();
			rest = rest.slice(found!.index + found![0].length);
		}
	});
});

describe('Staging workflow', () => {
	it('Triggers and permissions', () => {
		expect(Object.keys(workflow.jobs)).toEqual(['branch', 'checks', 'deploy']);
		expect(workflow.on).toEqual({ push: { branches: ['develop'] }, workflow_dispatch: null });
		expect(workflow.permissions).toEqual({ contents: 'read' });
		expect(workflow.concurrency).toEqual({ group: 'staging', 'cancel-in-progress': false });
		expect(text).not.toMatch(/git (push|tag|commit)|gh pr/);
	});

	it('Manual run on another branch', () => {
		expect(branch.steps.map((s) => s.name)).toEqual(['Check the branch']);
		const script = branch.steps[0].run!;
		// A failed branch check skips the other jobs: neither has a condition of its own.
		expect(checks.needs).toBe('branch');
		expect(deploy.needs).toBe('checks');
		for (const job of [checks, deploy]) expect(job).not.toHaveProperty('if');
		const result = run(script, { GITHUB_REF: 'refs/heads/master' });
		expect(result.status).not.toBe(0);
		expect(result.stdout).toContain('on the branch develop');
		expect(run(script, { GITHUB_REF: 'refs/heads/develop' }).status).toBe(0);
	});

	it('Same checks as CI', () => {
		const conventions = readFileSync('docs/conventions.md', 'utf8');
		const table = conventions.slice(conventions.indexOf('## Project checks'));
		const commands = [...table.matchAll(/^\| [^|]+\| `([^`]+)`/gm)].map((match) => match[1]);
		expect(commands).toHaveLength(6);
		const found = checks.steps.filter((s) => commands.includes(s.run ?? ''));
		expect(found.map((s) => s.run)).toEqual(commands);
		for (const s of found.slice(1)) expect(s.if).toBe('${{ !cancelled() }}');
		for (const s of checks.steps) expect(s).not.toHaveProperty('continue-on-error');
		expect(deploy.needs).toBe('checks');
		expect(deploy).not.toHaveProperty('if');
	});

	it('runs the whole deploy job, and only it, as staging', () => {
		expect(deploy.env).toEqual({ SITE_ENV: 'staging' });
		expect(text.match(/SITE_ENV/g)).toHaveLength(1);
		expect(step('Build').env).toEqual({ D1_DATABASE_ID: secret('STAGING_D1_DATABASE_ID') });
	});

	it('Order of the steps', () => {
		expect(deploy.steps[0].name).toBe('Check the settings');
		expect(deploy.steps.map((s) => s.run).filter(Boolean)).toEqual([
			step('Check the settings').run,
			'npm ci',
			'npm run build',
			'npx cf deploy --prebuilt --dry-run',
			step('Update the staging database').run,
			step('Publish').run
		]);
		for (const s of deploy.steps) {
			expect(s).not.toHaveProperty('if');
			expect(s).not.toHaveProperty('continue-on-error');
		}
	});

	it('takes each setting from a GitHub secret', () => {
		expect(step('Check the settings').env).toEqual(
			Object.fromEntries(settings.map((name) => [name, secret(name)]))
		);
		expect(step('Update the staging database').env).toEqual({
			CLOUDFLARE_API_TOKEN: secret('CLOUDFLARE_API_TOKEN'),
			CLOUDFLARE_ACCOUNT_ID: secret('CLOUDFLARE_ACCOUNT_ID'),
			D1_DATABASE_ID: secret('STAGING_D1_DATABASE_ID'),
			PRODUCTION_D1_DATABASE_ID: secret('D1_DATABASE_ID')
		});
	});

	const check = (changes: Record<string, string>) => {
		const result = run(step('Check the settings').run!, { ...values, ...changes });
		return { status: result.status, output: result.stdout + result.stderr };
	};

	it('All set', () => {
		expect(check({})).toEqual({ status: 0, output: '' });
	});

	it('Missing setting', () => {
		const { status, output } = check({ STAGING_D1_DATABASE_ID: '' });
		expect(status).not.toBe(0);
		expect(output).toContain('STAGING_D1_DATABASE_ID');
		expect(output).not.toContain('value-');
	});

	it.each([values.D1_DATABASE_ID, ` ${values.D1_DATABASE_ID.toUpperCase()}\n`])(
		'Staging set to the production database: %j',
		(id) => {
			const { status, output } = check({ STAGING_D1_DATABASE_ID: id });
			expect(status).not.toBe(0);
			expect(output).not.toMatch(/value-/i);
		}
	);

	it('Secrets passed to the deploy', () => {
		const [write, publish] = step('Publish').run!.trim().split('\n');
		expect(publish).toBe(
			'npx cf deploy --prebuilt --no-provision --secrets-file "$RUNNER_TEMP/secrets.json"'
		);
		const RUNNER_TEMP = resolve(tempDir());
		const result = run(write, { ...values, RUNNER_TEMP });
		expect(result.status, result.stderr).toBe(0);
		expect(result.stdout + result.stderr).toBe('');
		const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, OWNER_EMAIL } = values;
		expect(JSON.parse(readFileSync(`${RUNNER_TEMP}/secrets.json`, 'utf8'))).toEqual({
			GOOGLE_CLIENT_ID,
			GOOGLE_CLIENT_SECRET,
			OWNER_EMAIL
		});
		for (const s of deploy.steps)
			expect(s.run ?? '').not.toMatch(/echo.*\$\{?(!|GOOGLE|OWNER|CLOUDFLARE)/);
	});

	it.each([
		['workflow_dispatch', 'scripts/update-staging-db.ts --reset\n'],
		['push', 'scripts/update-staging-db.ts\n']
	])('Only by hand: %s', (GITHUB_EVENT_NAME, expected) => {
		// `node` replaced by a function that prints its arguments.
		const script = `node() { echo "$@"; }\n${step('Update the staging database').run}`;
		const result = run(script, { GITHUB_EVENT_NAME });
		expect(result.status, result.stderr).toBe(0);
		expect(result.stdout).toBe(expected);
	});
});
