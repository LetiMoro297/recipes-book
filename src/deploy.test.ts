import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { tempDir } from './lib/server/db/temp-dir.ts';

type Step = { name?: string; run?: string; env?: Record<string, string> };

const text = readFileSync('.github/workflows/deploy.yml', 'utf8');
const workflow = parse(text) as {
	on: unknown;
	permissions: unknown;
	concurrency: Record<string, unknown>;
	jobs: Record<string, { steps: Step[] }>;
};
const { steps } = workflow.jobs.deploy;
const step = (name: string) => steps.find((s) => s.name === name)!;

const settings = [
	'CLOUDFLARE_API_TOKEN',
	'CLOUDFLARE_ACCOUNT_ID',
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

describe('Deploy workflow', () => {
	it('Trigger', () => {
		expect(Object.keys(workflow.jobs)).toEqual(['deploy', 'tag']);
		expect(workflow.on).toEqual({ push: { branches: ['master'] } });
		expect(workflow.permissions).toEqual({ contents: 'read' });
		expect(workflow.concurrency).toEqual({ group: 'deploy', 'cancel-in-progress': false });
	});

	it('Order of the steps', () => {
		expect(steps[0].name).toBe('Check the settings');
		expect(steps.map((s) => s.run).filter(Boolean)).toEqual([
			step('Check the settings').run,
			'npm ci',
			'npm run build',
			'npx cf deploy --prebuilt --dry-run',
			'node scripts/update-online-db.ts',
			step('Publish').run
		]);
		for (const s of steps) {
			expect(s).not.toHaveProperty('if');
			expect(s).not.toHaveProperty('continue-on-error');
		}
	});

	it('takes each setting from the GitHub secret of the same name', () => {
		expect(Object.keys(step('Check the settings').env!)).toEqual(settings);
		for (const s of steps) {
			for (const [name, value] of Object.entries(s.env ?? {})) {
				expect(value).toBe(`\${{ secrets.${name} }}`);
			}
		}
		expect(step('Build').env).toHaveProperty('D1_DATABASE_ID');
	});

	it('Missing settings', () => {
		const result = run(step('Check the settings').run!, {
			...values,
			OWNER_EMAIL: '',
			D1_DATABASE_ID: ''
		});
		expect(result.status).not.toBe(0);
		const output = result.stdout + result.stderr;
		expect(output).toContain('OWNER_EMAIL');
		expect(output).toContain('D1_DATABASE_ID');
		expect(output).not.toContain('value-');
		expect(output).not.toContain('GOOGLE');
	});

	it('All set', () => {
		const result = run(step('Check the settings').run!, values);
		expect(result.status, result.stderr).toBe(0);
		expect(result.stdout + result.stderr).not.toContain('value-');
	});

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
		for (const s of steps)
			expect(s.run ?? '').not.toMatch(/echo.*\$\{?(!|GOOGLE|OWNER|CLOUDFLARE)/);
	});
});

describe('Release tag', () => {
	const job = workflow.jobs.tag as (typeof workflow.jobs)[string] & {
		needs: string;
		permissions: unknown;
	};
	/** The script with `git` replaced by a function that prints its arguments. */
	const tag = (MESSAGE: string) =>
		run(`git() { echo "git $*"; }\n${job.steps.at(-1)!.run}`, { MESSAGE });

	it('runs after the deploy, and alone can write', () => {
		expect(job.needs).toBe('deploy');
		expect(job.permissions).toEqual({ contents: 'write' });
	});

	it.each(['release: 2.1.0', 'release: 2.1.0 (#12)\n\nbody'])('tags %j', (message) => {
		const result = tag(message);
		expect(result.status, result.stderr).toBe(0);
		expect(result.stdout).toBe('git tag v2.1.0\ngit push origin v2.1.0\n');
	});

	it.each(['feat: a page', 'release: 2.1', 'chore: x\n\nrelease: 2.1.0'])(
		'does not tag %j',
		(message) => {
			const result = tag(message);
			expect(result.status, result.stderr).toBe(0);
			expect(result.stdout).not.toContain('git ');
		}
	);
});

describe('docs/manual-steps.md, "Publishing online"', () => {
	it('Complete list', () => {
		const section = readFileSync('docs/manual-steps.md', 'utf8')
			.split('\n## Publishing online\n')[1]
			.split('\n## ')[0];
		// In the order the human does them.
		const items = [
			/Cloudflare account[\s\S]*?payment card/,
			/workers\.dev/,
			/\*\*Database\.\*\*[\s\S]*?Create Database/,
			/\*\*Account ID\.\*\*/,
			/\*\*API token\*\*[\s\S]*?"Edit Cloudflare Workers"[\s\S]*?"D1", "Edit"/,
			/Authorized redirect URI[\s\S]*?\/accesso\/google/,
			...settings.map((name) => new RegExp(`\\| \`${name}\``)),
			/Merge the pull request into `master`[\s\S]*?follow the run/,
			/new database starts with no courses, units, categories or tools/,
			/sign in with the owner's account/,
			/Free plan limits[\s\S]*?cpuTimeMs[\s\S]*?1102/,
			/Remove the test recipe[\s\S]*?DELETE FROM recipe[\s\S]*?DELETE FROM ingredient/
		];
		let rest = section;
		for (const item of items) {
			const found = item.exec(rest);
			expect(found, `${item}`).not.toBeNull();
			rest = rest.slice(found!.index + found![0].length);
		}
	});
});
