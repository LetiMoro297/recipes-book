import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const client = '.svelte-kit/output/client';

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
