import { randomBytes } from 'node:crypto';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { content, serve } from './support.ts';

test.describe('home with content', () => {
	let site: Awaited<ReturnType<typeof serve>>;

	test.beforeAll(async () => {
		site = await serve(
			content({ torta: 'Torta', 'pasta-aglio-olio': 'Pasta' }, { aglio: 'Aglio' })
		);
	});
	test.afterAll(() => site.stop());

	test('lists nothing from the database', async () => {
		const html = await (await site.get('/')).text();
		expect(html).not.toMatch(/Torta|Aglio|Nessuna ricetta\.|Nessun ingrediente\./);
		expect(html).not.toMatch(/href="\/(ricette|ingredienti)\//);
	});

	test('no page has a back link in its content', async () => {
		for (const path of [
			'/',
			'/schedario',
			'/ingredienti',
			'/ingredienti/aglio',
			'/ricette/pasta-aglio-olio'
		]) {
			const html = await (await site.get(path)).text();
			const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
			expect(main, path).not.toBe('');
			expect(main, path).not.toMatch(/←|Scheda ricetta/);
			if (path.startsWith('/ricette/'))
				expect(main, path).not.toContain('href="/schedario#pasta-aglio-olio"');
		}
	});
});

test('the home is served with an empty database', async () => {
	const site = await serve(content({}, {}));
	try {
		const response = await site.get('/');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html).toContain('<title>Ricettario collaborativo</title>');
		expect(html).toContain('aria-label="Apri lo schedario"');
	} finally {
		site.stop();
	}
});

test.describe('photos', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	// Not in the repository, so not there when the site was built; as big as a photo may be.
	const pasta = randomBytes(400_000);
	const aglio = randomBytes(1000);

	test.beforeAll(async () => {
		site = await serve(
			content({ pasta: 'Pasta', torta: 'Torta', aglio: 'Aglio' }, { aglio: 'Aglio' }),
			[
				['recipes/pasta.webp', pasta],
				['ingredients/aglio.webp', aglio]
			]
		);
	});
	test.afterAll(() => site.stop());

	test('serves the loaded bytes with their headers, by section, also without their files', async () => {
		rmSync(site.photosPath, { recursive: true });
		for (const [path, bytes] of [
			['/foto/ricette/pasta', pasta],
			['/foto/ingredienti/aglio', aglio]
		] as const) {
			const response = await site.get(path);
			expect(response.status, path).toBe(200);
			expect(response.headers.get('content-type')).toBe('image/webp');
			expect(response.headers.get('x-content-type-options')).toBe('nosniff');
			expect(response.headers.get('cache-control')).toBe('private, no-cache');
			expect(Buffer.from(await response.arrayBuffer()).equals(bytes), path).toBe(true);
		}
	});

	test('answers 304 to the current ETag, also weak, and only to a signed-in user', async () => {
		const path = '/foto/ricette/pasta';
		const etag = (await site.get(path)).headers.get('etag')!;
		const revalidate = (tag: string, Cookie = site.cookie) =>
			fetch(`${site.url}${path}`, {
				headers: { Cookie, 'If-None-Match': tag },
				redirect: 'manual'
			});
		for (const tag of [etag, `W/${etag}`]) {
			const response = await revalidate(tag);
			expect(response.status, tag).toBe(304);
			expect(response.headers.get('etag')).toBe(etag);
			expect(response.headers.get('cache-control')).toBe('private, no-cache');
			expect(await response.text()).toBe('');
		}
		// The tag of another photo stands for the former one of a replaced photo.
		const stale = (await site.get('/foto/ingredienti/aglio')).headers.get('etag')!;
		const changed = await revalidate(stale);
		expect(changed.status).toBe(200);
		expect(changed.headers.get('etag')).toBe(etag);
		expect(Buffer.from(await changed.arrayBuffer()).equals(pasta)).toBe(true);
		const visitor = await revalidate(etag, '');
		expect(visitor.status).toBe(303);
		expect(visitor.headers.get('location')).toBe('/accesso');
	});

	test('answers 404 for unknown ids, items without photo and other sections', async () => {
		for (const path of [
			'/foto/ricette/nope',
			'/foto/ricette/torta',
			// Only the ingredient of this id has a photo.
			'/foto/ricette/aglio',
			'/foto/recipes/pasta',
			'/foto/ricette',
			'/foto/ricette/pasta/extra'
		])
			expect((await site.get(path)).status, path).toBe(404);
	});

	test('answers 404 for path traversal and never sends a file', async () => {
		for (const path of [
			'/foto/ricette/..%2F..%2Fingredients%2Faglio',
			'/foto/ricette/%2e%2e',
			'/foto/ricette/..%2Fpackage.json'
		]) {
			const response = await site.get(path);
			expect(response.status, path).toBe(404);
			const body = await response.text();
			expect(body, path).not.toContain('recipes-book');
			expect(body, path).not.toContain('WEBP');
		}
	});
});

test('the synthetic data: every page and every photo is served', async ({ request }) => {
	const ids = (folder: string) =>
		readdirSync(folder)
			.filter((name) => !name.startsWith('.'))
			.map((name) => name.replace(/\.\w+$/, ''));
	for (const [kind, section, list] of [
		['recipes', 'ricette', '/schedario'],
		['ingredients', 'ingredienti', '/ingredienti']
	]) {
		const listed = await request.get(list);
		expect(listed.status()).toBe(200);
		const html = await listed.text();
		expect(ids(`tests/fixtures/content/${kind}`).length).toBeGreaterThan(0);
		expect(ids(`tests/fixtures/content/photos/${kind}`).length).toBeGreaterThan(0);
		for (const id of ids(`tests/fixtures/content/${kind}`)) {
			expect(html, id).toMatch(new RegExp(`href="[^"]*[#/]${id}"`));
			expect((await request.get(`/${section}/${id}`)).status(), id).toBe(200);
		}
		for (const id of ids(`tests/fixtures/content/photos/${kind}`)) {
			const photo = await request.get(`/foto/${section}/${id}`);
			expect(photo.status(), id).toBe(200);
			const bytes = readFileSync(`tests/fixtures/content/photos/${kind}/${id}.webp`);
			expect((await photo.body()).equals(bytes), id).toBe(true);
		}
	}
});
