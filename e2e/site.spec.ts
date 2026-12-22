import { readFileSync, rmSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import {
	content,
	freePort,
	picture,
	serve,
	start,
	tempDir,
	waitUntilReachable
} from './support.ts';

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

	test.beforeAll(async () => {
		site = await serve(
			content(
				{ pasta: 'Pasta', torta: 'Torta', aglio: 'Aglio' },
				{ aglio: 'Aglio', olio: 'Olio', limone: 'Limone' }
			),
			{
				'recipes/pasta.jpg': await picture('jpeg', 4000, 3000),
				'ingredients/aglio.png': await picture('png'),
				'recipes/aglio.webp': await picture('webp'),
				'ingredients/olio.JPG': await picture('jpeg'),
				'ingredients/limone.jpeg': await picture('jpeg')
			}
		);
	});
	test.afterAll(() => site.stop());

	/** The photo the import left in the photos folder: every photo is a WebP named after its id. */
	const stored = (section: 'recipes' | 'ingredients', id: string) =>
		readFileSync(`${site.env.PHOTOS_PATH}/${section}/${id}.webp`);

	const photo = async (path: string) => {
		const response = await site.get(path);
		return [response.status, response.headers.get('content-type'), await response.text()];
	};

	test('serves the converted WebP bytes, by section', async () => {
		for (const [path, section, id] of [
			['/foto/ricette/pasta', 'recipes', 'pasta'],
			['/foto/ingredienti/aglio', 'ingredients', 'aglio'],
			['/foto/ricette/aglio', 'recipes', 'aglio'],
			['/foto/ingredienti/olio', 'ingredients', 'olio'],
			['/foto/ingredienti/limone', 'ingredients', 'limone']
		] as const) {
			const response = await site.get(path);
			expect(response.status, path).toBe(200);
			expect(response.headers.get('content-type'), path).toBe('image/webp');
			expect(Buffer.from(await response.arrayBuffer()), path).toEqual(stored(section, id));
		}
		const headers = (await site.get('/foto/ricette/pasta')).headers;
		expect(headers.get('content-length')).toBe(String(stored('recipes', 'pasta').length));
		expect(headers.get('x-content-type-options')).toBe('nosniff');
		expect(headers.get('cache-control')).toBe('no-cache');
	});

	test('a large JPEG is served as a WebP of at most 1200 px', async () => {
		const bytes = Buffer.from(await (await site.get('/foto/ricette/pasta')).arrayBuffer());
		const { format, width, height } = await sharp(bytes).metadata();
		expect([format, width, height]).toEqual(['webp', 1200, 900]);
	});

	test('answers 404 for unknown ids, items without photo and other sections', async () => {
		for (const path of [
			'/foto/ricette/nope',
			'/foto/ricette/torta',
			'/foto/recipes/pasta',
			'/foto/ricette',
			'/foto/ricette/pasta/extra'
		])
			expect((await site.get(path)).status, path).toBe(404);
	});

	test('answers 404 for path traversal and never sends another file', async () => {
		for (const path of [
			'/foto/ricette/..%2F..%2Fingredients%2Faglio',
			'/foto/ricette/%2e%2e',
			'/foto/ricette/..%2Fpackage.json',
			'/foto/ricette/..%2F..%2Fsecret.txt'
		]) {
			const [status, , body] = await photo(path);
			expect(status, path).toBe(404);
			expect(body, path).not.toContain('secret');
			expect(body, path).not.toContain('recipes-book');
		}
	});

	test('answers 404 when the file was removed after the import', async () => {
		rmSync(`${site.env.PHOTOS_PATH}/recipes/pasta.webp`);
		expect((await site.get('/foto/ricette/pasta')).status).toBe(404);
	});

	test('with PHOTOS_PATH unset, serves the tracked photos of content/photos', async () => {
		const port = await freePort();
		const server = start({ DATABASE_PATH: `${tempDir()}/app.db`, PORT: String(port) });
		try {
			await waitUntilReachable('127.0.0.1', port);
			const response = await fetch(`http://127.0.0.1:${port}/foto/ricette/pasta-aglio-olio`);
			expect(response.status).toBe(200);
			expect(response.headers.get('content-type')).toBe('image/webp');
			expect(Buffer.from(await response.arrayBuffer())).toEqual(
				readFileSync('content/photos/recipes/pasta-aglio-olio.webp')
			);
		} finally {
			server.stop();
		}
	});
});
