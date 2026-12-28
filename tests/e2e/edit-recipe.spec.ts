import { expect, test } from '@playwright/test';
import { content, ownerEmail, query, serve, signIn } from './support.ts';

const clean = (html: string) =>
	html.replace(/<!--.*?-->/g, '').replace(/ ?class="svelte-\w+"/g, '');

const torta = {
	title: 'Torta',
	description: 'Buona.',
	servings: 4,
	prep_minutes: 20,
	difficulty: 2,
	course: 'dolce',
	lines_grouped: false,
	steps_grouped: false,
	ingredients: [{ ingredient: 'aglio', quantity: 2, unit: 'g' }],
	steps: [{ text: 'Cuoci.' }]
};
/** The first bytes of a JPEG, then zeros. */
const jpeg = (size: number) => {
	const bytes = Buffer.alloc(size);
	bytes.set([0xff, 0xd8, 0xff, 0xe0]);
	return bytes;
};

test.describe('editing a recipe', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	let editor: string;

	test.beforeAll(async () => {
		site = await serve(
			content(
				{ torta: { title: 'Torta', servings: 4 }, pane: 'Pane', 'zuppa-calda': 'Zuppa calda' },
				{ aglio: 'Aglio' }
			),
			['recipes/pane.webp'],
			{ OWNER_EMAIL: ownerEmail }
		);
		editor = await signIn(site.statePath, { email: 'editor@example.com', level: 'edit' });
	});
	test.afterAll(() => site.stop());

	const save = (
		id: string,
		draft: object,
		fields: Record<string, string | Buffer>,
		cookie = editor
	) => {
		const body = new FormData();
		body.set('draft', JSON.stringify(draft));
		for (const [name, value] of Object.entries(fields))
			body.set(
				name,
				typeof value === 'string' ? value : new File([new Uint8Array(value)], 'a.jpg')
			);
		return fetch(`${site.url}/modifica/ricetta/${id}/riepilogo?/save`, {
			method: 'POST',
			headers: { Cookie: cookie, Origin: site.url, Accept: 'text/html' },
			body,
			redirect: 'manual'
		});
	};
	const stored = () =>
		query(
			site.statePath,
			'select id, title || version as value from recipe union all select id, detail from activity'
		);

	test('is open to the level edit and to the owner only, and linked from the recipe', async () => {
		const path = '/modifica/ricetta/torta/riepilogo';
		const reader = await signIn(site.statePath, { email: 'r@example.com', level: 'read' });
		const owner = await signIn(site.statePath, { email: ownerEmail, level: 'read' });
		for (const [cookie, status] of [
			[reader, 404],
			[site.cookie, 404],
			[editor, 200],
			[owner, 200]
		] as const) {
			expect((await site.get(path, cookie)).status).toBe(status);
			const page = await (await site.get('/ricette/torta', cookie)).text();
			expect(page.includes(`href="${path}"`)).toBe(status === 200);
		}
	});

	test('answers its addresses', async () => {
		const redirect = await site.get('/modifica/ricetta/torta', editor);
		expect(redirect.status).toBe(307);
		expect(redirect.headers.get('location')).toBe('/modifica/ricetta/torta/riepilogo');
		const statuses = await Promise.all(
			[
				'/modifica/ricetta/torta/title',
				'/modifica/ricetta/torta/ingredients/1/quantity',
				'/modifica/ricetta/torta/new_ingredients/1/cost',
				'/modifica/ricetta/torta/nope',
				'/modifica/ricetta/torta/title/1/text',
				'/modifica/ricetta/nope',
				'/modifica/ricetta/nope/riepilogo',
				'/modifica/ingrediente/aglio/riepilogo'
			].map(async (path) => (await site.get(path, editor)).status)
		);
		expect(statuses).toEqual([200, 200, 200, 404, 404, 404, 404, 404]);
	});

	test('serves the summary filled with the recipe', async () => {
		const html = clean(await (await site.get('/modifica/ricetta/pane/riepilogo', editor)).text());
		expect(html).toContain('Modifica ricetta');
		expect(html).toContain('>Pane<');
		expect(html).toContain('src="/foto/ricette/pane"');
		expect(html).toContain('Salva le modifiche');
		// The button goes back to the recipe.
		expect(html).toContain('href="/ricette/pane"');
	});

	test('saves an edit, adds, replaces and removes the photo, at the same address', async () => {
		const id = 'zuppa-calda';
		const photo = () => site.get(`/foto/ricette/${id}`, editor);
		const tags: (string | null)[] = [];
		for (const [version, size] of [
			['1', 1000],
			['2', 2000]
		] as const) {
			const bytes = jpeg(size);
			const response = await save(id, { ...torta, title: 'Crostata' }, { version, photo: bytes });
			expect(response.status).toBe(303);
			expect(response.headers.get('location')).toBe(`/ricette/${id}`);
			const served = await photo();
			expect(served.headers.get('content-type')).toBe('image/jpeg');
			expect(Buffer.from(await served.arrayBuffer()).equals(bytes)).toBe(true);
			tags.push(served.headers.get('etag'));
		}
		expect(tags[0]).not.toBe(tags[1]);
		expect(await (await site.get(`/ricette/${id}`)).text()).toContain('Crostata');
		expect((await site.get('/ricette/crostata')).status).toBe(404);
		expect(await (await site.get('/schedario')).text()).toContain(`/schedario#${id}`);

		expect((await save(id, torta, { version: '3', photo_removed: '1' })).status).toBe(303);
		expect((await photo()).status).toBe(404);
		expect(await (await site.get(`/ricette/${id}`)).text()).not.toContain(`/foto/ricette/${id}`);
	});

	test('refuses an old version, a wrong draft, too much data and who cannot edit', async () => {
		expect((await save('torta', torta, { version: '1' })).status).toBe(303);
		const before = await stored();
		const late = await save('torta', { ...torta, title: 'Tardi' }, { version: '1' });
		expect(late.status).toBe(409);
		expect(await late.text()).toContain('Nel frattempo questa ricetta è stata modificata');
		const wrong = await save('torta', { ...torta, course: 'zzz' }, { version: '2' });
		expect(wrong.status).toBe(400);
		expect(await wrong.text()).toContain('href="/modifica/ricetta/torta/course"');
		const heavy = await save('torta', torta, { version: '2', photo: jpeg(10_000_001) });
		expect(heavy.status).toBe(413);
		await heavy.text();
		expect((await save('torta', torta, { version: '2' }, site.cookie)).status).toBe(404);
		expect((await save('nope', torta, { version: '1' })).status).toBe(404);

		// The level is read at every request.
		await query(site.statePath, "update user set level = 'add' where email = 'editor@example.com'");
		expect((await save('torta', torta, { version: '2' })).status).toBe(404);
		await query(
			site.statePath,
			"update user set level = 'edit' where email = 'editor@example.com'"
		);
		expect(await stored()).toEqual(before);
	});
});
