import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { ownerEmail } from './support.ts';

const output = '.svelte-kit/output';
const client = `${output}/client`;

test('the client bundle contains no database code', () => {
	const files = readdirSync(client, { recursive: true, encoding: 'utf8' }).filter((f) =>
		f.endsWith('.js')
	);
	expect(files.length).toBeGreaterThan(0);
	for (const file of files) {
		expect(readFileSync(`${client}/${file}`, 'utf8')).not.toMatch(
			/drizzle|cloudflare:workers|recipe_step/i
		);
	}
});

test('no file of the build contains the secret, nor the rest of the configuration', () => {
	const files = readdirSync('.', { withFileTypes: true })
		.filter((d) => d.isDirectory() && ['.svelte-kit', '.cloudflare', 'build'].includes(d.name))
		.flatMap((d) => readdirSync(d.name, { recursive: true, withFileTypes: true }))
		.filter((f) => f.isFile())
		.map((f) => `${f.parentPath}/${f.name}`);
	expect(files.some((f) => f.startsWith(output))).toBe(true);
	for (const file of files) {
		const text = readFileSync(file, 'latin1');
		for (const value of ['e2e-client-id', 'e2e-client-secret', ownerEmail])
			expect(text.includes(value), `${file}: ${value}`).toBe(false);
	}
});
