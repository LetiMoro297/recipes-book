import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

type Step = {
	uses?: string;
	run?: string;
	if?: string;
	with?: Record<string, unknown>;
	env?: Record<string, string>;
	[key: string]: unknown;
};
type Job = { 'timeout-minutes'?: number; needs?: unknown; steps: Step[] };

const text = readFileSync('.github/workflows/ci.yml', 'utf8');
const workflow = parse(text) as {
	on: Record<string, { branches?: string[] }>;
	permissions: Record<string, string>;
	concurrency: Record<string, unknown>;
	jobs: Record<string, Job>;
};
const jobs = Object.entries(workflow.jobs);
const runs = (job: Job) => job.steps.map((step) => step.run);

describe('CI workflow', () => {
	it('Trigger and permissions', () => {
		expect(workflow.on).toEqual({ pull_request: { branches: ['master'] } });
		expect(workflow.permissions).toEqual({ contents: 'read' });
		expect(workflow.concurrency['cancel-in-progress']).toBe(true);
		expect(workflow.concurrency.group).toBeTruthy();
		for (const [, job] of jobs) expect(typeof job['timeout-minutes']).toBe('number');
		expect(text).not.toContain('secrets.');
	});

	it('Environment', () => {
		for (const name of ['checks', 'openspec']) {
			const { steps } = workflow.jobs[name];
			const setup = steps.findIndex((step) => step.uses?.startsWith('actions/setup-node@'));
			expect(steps[setup].with).toEqual({ 'node-version-file': '.nvmrc' });
			expect(steps.findIndex((step) => step.run === 'npm ci')).toBeGreaterThan(setup);
			expect(steps.findIndex((step) => step.run === 'npm ci')).toBe(
				steps.findIndex((step) => step.run !== undefined)
			);
		}
	});

	it('Official actions only', () => {
		const uses = jobs.flatMap(([, job]) => job.steps.map((step) => step.uses)).filter(Boolean);
		expect(uses.length).toBeGreaterThan(0);
		for (const use of uses)
			expect(use).toMatch(/^actions\/(checkout|setup-node|upload-artifact)@v\d+$/);
	});

	it('Project checks reported', () => {
		const conventions = readFileSync('docs/conventions.md', 'utf8');
		const table = conventions.slice(conventions.indexOf('## Project checks'));
		const commands = [...table.matchAll(/^\| [^|]+\| `([^`]+)`/gm)].map((match) => match[1]);
		expect(commands).toHaveLength(6);
		const steps = workflow.jobs.checks.steps.filter((step) => commands.includes(step.run ?? ''));
		expect(steps.map((step) => step.run)).toEqual(commands);
		steps.forEach((step, index) => {
			if (index > 0) expect(step.if).toBe('${{ !cancelled() }}');
			expect(step).not.toHaveProperty('continue-on-error');
		});
	});

	it('Install before the tests', () => {
		const install = 'npm run browsers:install -- --with-deps';
		for (const file of ['ci.yml', 'staging.yml']) {
			const { jobs } = parse(readFileSync(`.github/workflows/${file}`, 'utf8')) as typeof workflow;
			const { steps } = jobs.checks;
			const at = (run: string) => steps.findIndex((step) => step.run === run);
			expect(at(install)).toBeGreaterThan(at('npm ci'));
			expect(at('npm run test:browser')).toBeGreaterThan(at(install));
			for (const step of [steps[at(install)], steps[at('npm run test:browser')]]) {
				expect(step.if).toBe('${{ !cancelled() }}');
				expect(step).not.toHaveProperty('continue-on-error');
			}
		}
	});

	it('Upload step', () => {
		for (const file of ['ci.yml', 'staging.yml']) {
			const { jobs } = parse(readFileSync(`.github/workflows/${file}`, 'utf8')) as typeof workflow;
			const { steps } = jobs.checks;
			const upload = steps.findIndex((step) => step.uses?.startsWith('actions/upload-artifact@'));
			expect(upload).toBeGreaterThan(
				steps.findIndex((step) => step.run === 'npm run test:browser')
			);
			expect(steps[upload].if).toBe('${{ !cancelled() }}');
			expect(steps[upload]).not.toHaveProperty('continue-on-error');
			expect(steps[upload].with).toEqual({
				name: expect.stringContaining('github.run_attempt'),
				path: 'test-results/',
				'if-no-files-found': 'ignore'
			});
		}
	});

	it('OpenSpec validated', () => {
		const { steps } = workflow.jobs.openspec;
		expect(runs(workflow.jobs.openspec)).toContain('npx openspec validate --all --strict');
		for (const step of steps) expect(step).not.toHaveProperty('continue-on-error');
		const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
		expect(pkg.devDependencies).toHaveProperty('@fission-ai/openspec');
	});

	it('PR commits checked', () => {
		const { steps } = workflow.jobs.commitlint;
		const checkout = steps.find((step) => step.uses?.startsWith('actions/checkout@'));
		expect(checkout?.with).toEqual({ 'fetch-depth': 0 });
		const lint = steps.find((step) => step.run?.includes('commitlint'));
		expect(lint?.run).toBe('npx commitlint --from "$BASE_SHA" --to "$HEAD_SHA"');
		expect(lint?.env).toEqual({
			BASE_SHA: '${{ github.event.pull_request.base.sha }}',
			HEAD_SHA: '${{ github.event.pull_request.head.sha }}'
		});
		expect(lint).not.toHaveProperty('continue-on-error');
	});

	it('Audit warns only', () => {
		const audit = workflow.jobs.audit.steps.find((step) => step.run?.includes('npm audit'));
		expect(audit?.run).toMatch(/^npm audit \|\| echo "::warning::.*"$/);
		expect(audit).not.toHaveProperty('continue-on-error');
		for (const [, job] of jobs) expect(job.needs).toBeUndefined();
	});

	it('No Dependabot file', () => {
		for (const name of ['dependabot.yml', 'dependabot.yaml']) {
			expect(existsSync(`.github/${name}`)).toBe(false);
		}
	});
});
