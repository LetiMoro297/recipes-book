import { expect, test } from '@playwright/test';
import { content, query, serve } from './support.ts';

type Site = Awaited<ReturnType<typeof serve>>;

/** The `[href, text]` of the links of the page content to an ingredient. */
const links = (html: string) =>
	[
		...(html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '').matchAll(
			/<a href="(\/ingredienti\/[^"]*)">([^<]*)<\/a>/g
		)
	].map((m) => [m[1], m[2]]);

test.describe('ingredient list', () => {
	let site: Site;

	test.beforeAll(async () => {
		site = await serve(content({}, { olio: 'Olio', aglio: 'Aglio' }));
	});
	test.afterAll(() => site.stop());

	test('page served: 200, title, one visible h1, the links in order', async () => {
		const response = await site.get('/ingredienti');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(
			'Ingredienti – Ricettario collaborativo'
		);
		expect(html.match(/<h1[ >]/g)).toHaveLength(1);
		expect(html).toMatch(/<h1(?! class="sr-only")[^>]*>Ingredienti<\/h1>/);
		expect(links(html)).toEqual([
			['/ingredienti/aglio', 'Aglio'],
			['/ingredienti/olio', 'Olio']
		]);
		expect(html.match(/<main[\s\S]*<\/main>/)?.[0]).not.toContain('←');
	});

	test('the links are served', async () => {
		for (const [href, name] of links(await (await site.get('/ingredienti')).text())) {
			const response = await site.get(href);
			expect(response.status, href).toBe(200);
			expect(await response.text(), href).toMatch(new RegExp(`<h1[^>]*>${name}</h1>`));
		}
	});

	test('shows the database at every request, names as text, in Italian order', async () => {
		await query(
			site.statePath,
			`insert into ingredient (id, name, category_id, cost, diet) values
				('zucca', 'Zucca', 'verdura', 'low', 'vegan'),
				('banana', 'banana', 'verdura', 'low', 'vegan'),
				('acini', 'àcini', 'verdura', 'low', 'vegan'),
				('pepe', 'Sale & <pepe>', 'verdura', 'low', 'vegan')`
		);
		const html = await (await site.get('/ingredienti')).text();
		expect(links(html).map(([, name]) => name)).toEqual([
			'àcini',
			'Aglio',
			'banana',
			'Olio',
			'Sale &amp; &lt;pepe>',
			'Zucca'
		]);
		expect(html).not.toContain('<pepe>');
	});

	test('empty database: the message and no link', async () => {
		await query(site.statePath, 'delete from ingredient');
		const response = await site.get('/ingredienti');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html).toContain('Nessun ingrediente.');
		expect(html).not.toContain('href="/ingredienti/');
	});
});
