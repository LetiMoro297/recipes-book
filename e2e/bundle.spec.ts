import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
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

test('the build holds no photo of the repository, raw or base64', () => {
	// The build writes both: the second holds the deployed Worker and its public assets.
	const built = ['.svelte-kit', '.cloudflare/output'].flatMap((output) =>
		readdirSync(output, { recursive: true, withFileTypes: true })
			.filter((e) => e.isFile())
			.map((e) => readFileSync(join(e.parentPath, e.name)))
	);
	const photos = readdirSync('content/photos', { recursive: true, encoding: 'utf8' })
		.filter((f) => f.endsWith('.webp'))
		.map((f) => readFileSync(`content/photos/${f}`));
	expect(photos.length).toBeGreaterThan(0);
	for (const photo of photos) {
		// A slice of the base64, to be found whatever surrounds it.
		const base64 = photo.toString('base64').slice(0, 100);
		expect(built.some((file) => file.equals(photo) || file.includes(base64))).toBe(false);
	}
});
