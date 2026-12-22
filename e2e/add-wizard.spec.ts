import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { content, query, serve } from './support.ts';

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
		const notice =
			'Per ora non si può salvare: la funzione tornerà presto. Le risposte restano in questo browser.';
		expect(body).toContain(notice);
		expect(body.indexOf(notice)).toBeLessThan(body.indexOf('<a '));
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
			['dolce', 'Dolce']
		]);
	});

	test('has the save form in the recipe summary', async () => {
		const html = main(await (await site.get('/aggiungi/ricetta/riepilogo')).text());
		expect(html).toContain('name="draft"');
		expect(html).toContain('Salva la ricetta');
		expect(html).not.toContain('non è ancora disponibile');
	});

	test('counts 15 questions and serves the screens of the lists', async () => {
		const title = main(await (await site.get('/aggiungi/ricetta/title')).text());
		expect(title).toContain('Domanda 1 di 15');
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

	test('refuses an ingredient, a recipe with a photo and a broken draft, changing nothing', async () => {
		const files = () =>
			['recipes', 'ingredients'].flatMap((kind) =>
				readdirSync(`${dir}/${kind}`).map((f) => [f, readFileSync(`${dir}/${kind}/${f}`, 'utf8')])
			);
		const stored = () =>
			query(
				site.statePath,
				'select id, name from ingredient union all select id, title from recipe'
			);
		const before = [files(), await stored()];
		const ingredient = { name: 'Zenzero', category: 'verdura', cost: 'low', diet: 'vegan' };
		const recipe = {
			title: 'Torta al limone',
			description: 'Buona.',
			servings: 6,
			prep_minutes: 20,
			difficulty: 2,
			course: 'dolce',
			lines_grouped: false,
			steps_grouped: false,
			ingredients: [{ ingredient: 'aglio', quantity: 2, unit: 'g' }],
			steps: [{ text: 'Cuoci.' }]
		};
		const form = (draft: string, photo?: Buffer) => {
			const body = new FormData();
			body.set('draft', draft);
			if (photo) body.set('photo', new File([new Uint8Array(photo)], 'IMG_1.webp'));
			return body;
		};
		const post = (path: string, body: FormData) =>
			fetch(`${site.url}${path}?/save`, {
				method: 'POST',
				headers: { Cookie: site.cookie, Origin: site.url, Accept: 'text/html' },
				body,
				redirect: 'manual'
			});
		const photo = readFileSync('content/photos/recipes/pasta-aglio-olio.webp');
		for (const [path, body] of [
			['/aggiungi/ingrediente/riepilogo', form(JSON.stringify(ingredient))],
			['/aggiungi/ricetta/riepilogo', form(JSON.stringify(recipe), photo)],
			['/aggiungi/ricetta/riepilogo', form('{')]
		] as const) {
			const response = await post(path, body);
			expect(response.status, path).toBe(503);
			const html = main(await response.text());
			expect(html).toContain('Per ora non si può aggiungere: la funzione tornerà presto.');
			expect(html).not.toContain('Correggi');
		}
		expect((await post('/aggiungi/piatto/riepilogo', form('{'))).status).toBe(404);
		expect([files(), await stored()]).toEqual(before);
	});
});
