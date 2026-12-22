import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { beforeEach, expect, it, vi } from 'vitest';
import { config, site } from './test-support.ts';

vi.mock('cloudflare:workers', async () => (await import('./test-support.ts')).site);
const { accessConfig, isOwner } = await import('./config.ts');

beforeEach(() => void Object.assign(site.env, config));

it('gives the complete configuration', () => {
	expect(accessConfig()).toEqual({
		clientId: 'client',
		clientSecret: 'secret',
		ownerEmail: 'Owner@example.com'
	});
});

it('is missing, and nobody is the owner, when any value is missing or empty', () => {
	for (const name of Object.keys(config))
		for (const value of [undefined, '', '  ']) {
			Object.assign(site.env, config, { [name]: value });
			expect(accessConfig(), `${name}: ${value}`).toBeUndefined();
			expect(isOwner('owner@example.com')).toBe(false);
			expect(isOwner('')).toBe(false);
		}
});

it('recognises the owner ignoring case', () => {
	expect(isOwner('owner@EXAMPLE.com')).toBe(true);
	expect(isOwner('other@example.com')).toBe(false);
});

it('git ignores .env and not .env.example, which names the variables without values', () => {
	const ignored = (file: string) => spawnSync('git', ['check-ignore', '-q', file]).status === 0;
	expect(ignored('.env')).toBe(true);
	expect(ignored('.env.example')).toBe(false);
	const lines = readFileSync('.env.example', 'utf8').split('\n');
	for (const name of Object.keys(config)) expect(lines).toContain(`${name}=`);
});
