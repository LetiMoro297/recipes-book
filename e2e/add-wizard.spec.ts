import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { content, serve } from './support.ts';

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

	const post = (path: string, draft: string) =>
		fetch(`${site.url}${path}?/save`, {
			method: 'POST',
			headers: {
				Origin: site.url,
				Accept: 'text/html',
				'Content-Type': 'application/x-www-form-urlencoded'
			},
			body: new URLSearchParams({ draft }),
			redirect: 'manual'
		});
	const ingredients = () => readdirSync(`${dir}/ingredients`).sort();
	const recipes = () => readdirSync(`${dir}/recipes`).sort();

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
		expect(clean(html)).not.toContain('href="/aggiungi"');
		expect(html).not.toContain('aria-current');
	});

	test('redirects a kind to its first screen; unknown ones are 404', async () => {
		const redirect = await fetch(`${site.url}/aggiungi/ricetta`, { redirect: 'manual' });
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
				headers: { Host: 'example.org', 'X-Forwarded-For': '203.0.113.9' }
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

	test('saves a recipe with a new ingredient, then refuses it again and a tampered draft', async () => {
		const draft = {
			title: 'Torta al limone',
			description: 'Buona.',
			servings: 6,
			prep_minutes: 20,
			difficulty: 2,
			course: 'dolce',
			lines_grouped: false,
			steps_grouped: false,
			ingredients: [{ ingredient: 'aglio', quantity: 2, unit: 'g' }, { ingredient: 'peperoncino' }],
			steps: [{ text: 'Cuoci.' }],
			new_ingredients: { peperoncino: 'Peperoncino' },
			ingredient_drafts: { peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan' } }
		};
		const saved = await post('/aggiungi/ricetta/riepilogo', JSON.stringify(draft));
		expect(saved.status).toBe(303);
		expect(saved.headers.get('location')).toBe('/ricette/torta-al-limone');
		expect(readFileSync(`${dir}/ingredients/peperoncino.yaml`, 'utf8')).toContain(
			'name: Peperoncino'
		);
		expect((await site.get('/ricette/torta-al-limone')).status).toBe(200);
		expect((await site.get('/ingredienti/peperoncino')).status).toBe(200);

		const before = [recipes(), ingredients()];
		const again = await post('/aggiungi/ricetta/riepilogo', JSON.stringify(draft));
		expect(again.status).toBe(422);
		const tampered = {
			...draft,
			title: 'Torta bis',
			ingredients: [{ ingredient: 'aglio', quantity: 2, unit: 'zzz' }]
		};
		expect((await post('/aggiungi/ricetta/riepilogo', JSON.stringify(tampered))).status).toBe(400);
		expect([recipes(), ingredients()]).toEqual(before);
	});

	test('saves an ingredient, then refuses the same id and a broken draft', async () => {
		const draft = JSON.stringify({
			name: 'Zenzero',
			category: 'verdura',
			cost: 'low',
			diet: 'vegan'
		});
		const saved = await post('/aggiungi/ingrediente/riepilogo', draft);
		expect(saved.status).toBe(303);
		expect(saved.headers.get('location')).toBe('/ingredienti/zenzero');
		expect(readFileSync(`${dir}/ingredients/zenzero.yaml`, 'utf8')).toContain('name: Zenzero');
		expect((await site.get('/ingredienti/zenzero')).status).toBe(200);

		const before = ingredients();
		const again = await post('/aggiungi/ingrediente/riepilogo', draft);
		expect(again.status).toBe(422);
		expect(await again.text()).toContain('esiste già');
		for (const broken of ['{', JSON.stringify({ name: 'Nuovo', cost: 'free' })])
			expect((await post('/aggiungi/ingrediente/riepilogo', broken)).status).toBe(400);
		expect((await post('/aggiungi/ricetta/title', draft)).status).toBe(404);
		expect(ingredients()).toEqual(before);
		expect(existsSync(`${dir}/ingredients/nuovo.yaml`)).toBe(false);
	});
});
