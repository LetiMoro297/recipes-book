import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
	content,
	freePort,
	query,
	serve,
	signIn,
	startDev,
	waitUntilReachable
} from './support.ts';

const clean = (html: string) =>
	html.replace(/<!--.*?-->/g, '').replace(/ ?class="svelte-\w+"/g, '');
/** The part of a page inside `main`. */
const main = (html: string) => clean(html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '');

test.describe('add wizard', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	let dir: string;

	test.beforeAll(async () => {
		dir = content({ 'pasta-aglio-olio': 'Pasta aglio e olio' }, { aglio: 'Aglio' });
		site = await serve(dir);
	});
	test.afterAll(() => site.stop());

	test('serves the choice page with its two links and no menu entry', async () => {
		const response = await site.get('/aggiungi');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html).toContain('<title>Aggiungi – Ricettario collaborativo</title>');
		const body = main(html);
		expect(body.match(/<h1[^>]*>([^<]*)</g)).toEqual(['<h1>Cosa vuoi aggiungere?<']);
		expect(
			[...body.matchAll(/<a [^>]*href="([^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]])
		).toEqual([
			['/aggiungi/ricetta', 'Una ricetta'],
			['/aggiungi/ingrediente', 'Un ingrediente']
		]);
		expect(body).not.toMatch(/salvare|sospes/);
		expect(clean(html)).not.toContain('href="/aggiungi"');
		expect(html).not.toContain('aria-current');
	});

	test('redirects a kind to its first screen; unknown ones are 404', async () => {
		const redirect = await site.get('/aggiungi/ricetta');
		expect(redirect.status).toBe(307);
		expect(redirect.headers.get('location')).toBe('/aggiungi/ricetta/title');
		const statuses = await Promise.all(
			[
				'/aggiungi/ricetta/title',
				'/aggiungi/ingrediente/riepilogo',
				'/aggiungi/ricetta/nope',
				'/aggiungi/piatto/title'
			].map(async (p) => (await site.get(p)).status)
		);
		expect(statuses).toEqual([200, 200, 404, 404]);
	});

	test('serves a screen with its question, hint and the options of the database', async () => {
		const title = main(await (await site.get('/aggiungi/ricetta/title')).text());
		expect(title).toContain('>Titolo?</h1>');
		expect(title).toContain('Deve iniziare con una lettera');
		const course = main(await (await site.get('/aggiungi/ricetta/course')).text());
		expect(
			[...course.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]])
		).toEqual([
			['primo', 'Primo'],
			['dolce', 'Dolce'],
			['+', 'Altro…']
		]);
	});

	test('has the save form in the recipe summary', async () => {
		const html = main(await (await site.get('/aggiungi/ricetta/riepilogo')).text());
		expect(html).toContain('name="draft"');
		expect(html).toContain('Salva la ricetta');
		expect(html).not.toContain('non è ancora disponibile');
	});

	test('counts 16 questions and serves the screens of the lists', async () => {
		const title = main(await (await site.get('/aggiungi/ricetta/title')).text());
		expect(title).toContain('Domanda 1 di 16');
		for (const [path, question] of [
			['lines_grouped', 'Vuoi dividere gli ingredienti in gruppi?'],
			['ingredients', 'Ingredienti?'],
			['steps_grouped', 'Vuoi dividere i passaggi in gruppi?'],
			['steps', 'Passaggi?']
		]) {
			const response = await site.get(`/aggiungi/ricetta/${path}`);
			expect(response.status, path).toBe(200);
			expect(main(await response.text()), path).toContain(`>${question}</h1>`);
		}
	});

	test('serves an entry screen with the ingredients of the database', async () => {
		const html = main(await (await site.get('/aggiungi/ricetta/ingredients/1/ingredient')).text());
		expect(html).toContain('>Quale ingrediente?</h1>');
		expect(html).toMatch(/<datalist id="suggestions"><option value="Aglio">/);
	});

	test('answers the entry addresses', async () => {
		const statuses = await Promise.all(
			[
				'/aggiungi/ricetta/ingredients',
				'/aggiungi/ricetta/steps/3/text',
				'/aggiungi/ricetta/lines_grouped',
				'/aggiungi/ingrediente/ingredients/1/ingredient',
				'/aggiungi/ricetta/title/1/ingredient',
				'/aggiungi/ricetta/ingredients/1/nope',
				'/aggiungi/ricetta/ingredients/0/ingredient',
				'/aggiungi/ricetta/ingredients/x/ingredient'
			].map(async (p) => (await site.get(p)).status)
		);
		expect(statuses).toEqual([200, 200, 200, 404, 404, 404, 404, 404]);
	});

	test('answers any host and forwarded address', async () => {
		for (const path of ['/aggiungi', '/aggiungi/ingrediente/name']) {
			const response = await fetch(`${site.url}${path}`, {
				headers: { Cookie: site.cookie, Host: 'example.org', 'X-Forwarded-For': '203.0.113.9' }
			});
			expect(response.status, path).toBe(200);
		}
	});

	test('answers the addresses of a new ingredient', async () => {
		const statuses = await Promise.all(
			[
				'/aggiungi/ricetta/new_ingredients',
				'/aggiungi/ricetta/new_ingredients/2/cost',
				'/aggiungi/ricetta/new_ingredients/1/name',
				'/aggiungi/ingrediente/new_ingredients'
			].map(async (p) => (await site.get(p)).status)
		);
		expect(statuses).toEqual([200, 200, 404, 404]);
	});

	/** Every file under the content and photos folders, with its bytes. */
	const files = () =>
		[dir, site.photosPath].flatMap((folder) =>
			readdirSync(folder, { recursive: true, withFileTypes: true })
				.filter((f) => f.isFile())
				.map((f) => [f.name, readFileSync(`${f.parentPath}/${f.name}`, 'base64')])
		);
	const stored = () =>
		query(
			site.statePath,
			`select id, name from ingredient union all select id, title from recipe
			union all select id, detail from activity`
		);

	test('saves a recipe with a new ingredient and their photos, writing no file', async () => {
		const before = files();
		const photo = jpeg(1000);
		const other = jpeg(2000);
		const response = await post(site, 'ricetta', torta, { photo, 'photo:peperoncino': other });
		expect(response.status).toBe(303);
		expect(response.headers.get('location')).toBe('/ricette/torta-al-limone');

		const index = await (await site.get('/schedario')).text();
		expect(index).toContain('/schedario#torta-al-limone');
		for (const [path, name, src, bytes] of [
			['/ricette/torta-al-limone', 'Torta al limone', '/foto/ricette/torta-al-limone', photo],
			['/ingredienti/peperoncino', 'Peperoncino', '/foto/ingredienti/peperoncino', other]
		] as const) {
			const page = await site.get(path);
			expect(page.status, path).toBe(200);
			const html = main(await page.text());
			expect(html).toContain(name);
			expect(html).toContain(`src="${src}"`);
			const served = await site.get(src);
			expect(served.status).toBe(200);
			expect(Object.fromEntries(served.headers)).toMatchObject({
				'content-type': 'image/jpeg',
				'cache-control': 'private, no-cache',
				'x-content-type-options': 'nosniff'
			});
			expect(Buffer.from(await served.arrayBuffer()).equals(bytes)).toBe(true);
		}
		expect(files()).toEqual(before);
	});

	test('saves an ingredient alone, without a photo', async () => {
		const response = await post(site, 'ingrediente', zenzero, { photo: Buffer.alloc(0) });
		expect(response.status).toBe(303);
		expect(response.headers.get('location')).toBe('/ingredienti/zenzero');
		expect((await site.get('/ingredienti/zenzero')).status).toBe(200);
		expect((await site.get('/foto/ingredienti/zenzero')).status).toBe(404);
	});

	test('refuses wrong drafts, too much data and who cannot add, changing nothing', async () => {
		const before = await stored();
		const wrong = { ...torta, title: 'Crostata' };
		for (const [draft, message, links] of [
			[{ ...torta, title: 'Pasta aglio olio' }, 'esiste già: scegli un altro nome.', 1],
			[{ ...wrong, course: 'zzz' }, 'non è tra le scelte possibili.', 1],
			['{', 'La bozza inviata non è valida.', 0]
		] as const) {
			const response = await post(site, 'ricetta', draft);
			expect(response.status, message).toBe(400);
			const html = main(await response.text());
			expect(html).toContain(message);
			expect(html.match(/>Correggi</g) ?? []).toHaveLength(links);
		}
		const text = await post(site, 'ricetta', wrong, { photo: Buffer.from('testo') });
		expect(text.status).toBe(400);
		expect(main(await text.text())).toContain('Foto della ricetta: la foto non è valida.');
		const heavy = await post(site, 'ricetta', wrong, { photo: jpeg(10_000_001) });
		expect(heavy.status).toBe(413);
		expect((await post(site, 'piatto', wrong)).status).toBe(404);
		const reader = await signIn(site.statePath, { email: 'reader@example.com', level: 'read' });
		expect((await post(site, 'ricetta', wrong, {}, reader)).status).toBe(404);
		expect(await stored()).toEqual(before);
	});

	test('refuses 21 photos, and a body over the limit with or without its length', async () => {
		const before = await stored();
		const ids = Array.from({ length: 21 }, (_, i) => `erba-${i}`);
		const many = {
			...torta,
			title: 'Erbe',
			ingredients: ids.map((ingredient) => ({ ingredient })),
			new_ingredients: Object.fromEntries(ids.map((id, i) => [id, `Erba ${i}`])),
			ingredient_drafts: Object.fromEntries(
				ids.map((id) => [id, torta.ingredient_drafts.peperoncino])
			)
		};
		const photos = Object.fromEntries(ids.map((id) => [`photo:${id}`, jpeg(10)]));
		const tooMany = await post(site, 'ricetta', many, photos);
		expect(tooMany.status).toBe(400);
		expect(main(await tooMany.text())).toContain('Troppe foto: al massimo 20 per volta.');

		const bytes = new Uint8Array(10_000_001);
		// A stream has no known length: it is sent chunked, without `Content-Length`.
		for (const body of [bytes, new Blob([bytes]).stream()]) {
			const response = await fetch(`${site.url}/aggiungi/ricetta/riepilogo?/save`, {
				method: 'POST',
				headers: {
					Cookie: site.cookie,
					Origin: site.url,
					Accept: 'text/html',
					'Content-Type': 'multipart/form-data; boundary=x'
				},
				body,
				duplex: 'half'
			} as RequestInit);
			expect(response.status).toBe(413);
			await response.text();
		}
		expect(await stored()).toEqual(before);
	});
});

const zenzero = {
	name: 'Zenzero',
	category: 'verdura',
	cost: 'low',
	diet: 'vegan',
	allergens: ['none']
};
const torta = {
	title: 'Torta al limone',
	description: 'Buona.',
	servings: 6,
	prep_minutes: 20,
	difficulty: 2,
	course: 'dolce',
	lines_grouped: false,
	steps_grouped: false,
	ingredients: [{ ingredient: 'aglio', quantity: 2, unit: 'g' }, { ingredient: 'peperoncino' }],
	new_ingredients: { peperoncino: 'Peperoncino' },
	ingredient_drafts: {
		peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] }
	},
	steps: [{ text: 'Mescola.' }, { text: 'Cuoci.' }]
};
/** The first bytes of a JPEG, then zeros. */
const jpeg = (size: number) => {
	const bytes = Buffer.alloc(size);
	bytes.set([0xff, 0xd8, 0xff, 0xe0]);
	return bytes;
};

/** Posts a draft, with its photos by entry name, to the save of a kind. */
function post(
	site: { url: string; cookie: string },
	kind: string,
	draft: unknown,
	photos: Record<string, Buffer> = {},
	cookie = site.cookie
) {
	const body = new FormData();
	body.set('draft', typeof draft === 'string' ? draft : JSON.stringify(draft));
	for (const [entry, bytes] of Object.entries(photos))
		body.set(entry, new File([new Uint8Array(bytes)], bytes.length ? 'IMG_1.jpg' : ''));
	return fetch(`${site.url}/aggiungi/${kind}/riepilogo?/save`, {
		method: 'POST',
		headers: { Cookie: cookie, Origin: site.url, Accept: 'text/html' },
		body,
		redirect: 'manual'
	});
}

test('keeps an added recipe when the site is stopped and started again', async () => {
	const dir = content({}, { aglio: 'Aglio' });
	const site = await serve(dir);
	try {
		expect((await post(site, 'ricetta', torta)).status).toBe(303);
	} finally {
		site.stop();
	}
	await site.exited;
	const port = await freePort();
	const again = startDev(['--port', String(port)], {
		D1_STATE_PATH: site.statePath,
		PHOTOS_PATH: site.photosPath,
		CONTENT_PATH: dir
	});
	try {
		await waitUntilReachable('localhost', port);
		const response = await fetch(`http://localhost:${port}/ricette/torta-al-limone`, {
			headers: { Cookie: site.cookie }
		});
		expect(response.status).toBe(200);
	} finally {
		again.stop();
	}
});
