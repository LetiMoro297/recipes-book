import { expect, test } from '@playwright/test';
import { content, ownerEmail, query, serve, signIn } from './support.ts';

const draft = {
	name: 'Aglio',
	category: 'verdura',
	cost: 'low',
	diet: 'vegan',
	allergens: ['none']
};
/** The first bytes of a JPEG, then zeros. */
const jpeg = (size: number) => {
	const bytes = Buffer.alloc(size);
	bytes.set([0xff, 0xd8, 0xff, 0xe0]);
	return bytes;
};

test.describe('editing an ingredient', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	let editor: string;

	test.beforeAll(async () => {
		site = await serve(
			content(
				{ torta: { title: 'Torta' } },
				{ aglio: 'Aglio', cipolla: 'Cipolla', 'panna-fresca': 'Panna fresca' }
			),
			[],
			{ OWNER_EMAIL: ownerEmail }
		);
		editor = await signIn(site.statePath, { email: 'editor@example.com', level: 'edit' });
	});
	test.afterAll(() => site.stop());

	const save = (
		id: string,
		changes: object,
		fields: Record<string, string | Buffer>,
		cookie = editor
	) => {
		const body = new FormData();
		body.set('draft', JSON.stringify({ ...draft, ...changes }));
		for (const [name, value] of Object.entries(fields))
			body.set(
				name,
				typeof value === 'string' ? value : new File([new Uint8Array(value)], 'a.jpg')
			);
		return fetch(`${site.url}/modifica/ingrediente/${id}/riepilogo?/save`, {
			method: 'POST',
			headers: { Cookie: cookie, Origin: site.url, Accept: 'text/html' },
			body,
			redirect: 'manual'
		});
	};

	test('is open to the level edit and to the owner only, and linked from the ingredient', async () => {
		const path = '/modifica/ingrediente/aglio/riepilogo';
		const reader = await signIn(site.statePath, { email: 'r@example.com', level: 'read' });
		const owner = await signIn(site.statePath, { email: ownerEmail, level: 'read' });
		for (const [cookie, status] of [
			[reader, 404],
			[site.cookie, 404],
			[editor, 200],
			[owner, 200]
		] as const) {
			expect((await site.get(path, cookie)).status).toBe(status);
			const page = await (await site.get('/ingredienti/aglio', cookie)).text();
			expect(page.includes(`href="${path}"`)).toBe(status === 200);
		}
		expect((await save('aglio', {}, { version: '1' }, site.cookie)).status).toBe(404);
	});

	test('answers its addresses', async () => {
		const redirect = await site.get('/modifica/ingrediente/aglio', editor);
		expect(redirect.status).toBe(307);
		expect(redirect.headers.get('location')).toBe('/modifica/ingrediente/aglio/riepilogo');
		const statuses = await Promise.all(
			[
				'/modifica/ingrediente/aglio/name',
				'/modifica/ingrediente/aglio/title',
				'/modifica/ingrediente/aglio/new_ingredients',
				'/modifica/ingrediente/aglio/name/1/text',
				'/modifica/ingrediente/nope/riepilogo'
			].map(async (path) => (await site.get(path, editor)).status)
		);
		expect(statuses).toEqual([200, 404, 404, 404, 404]);
	});

	test('saves an edit with a photo at the same address, then removes the photo', async () => {
		const id = 'panna-fresca';
		const photo = () => site.get(`/foto/ingredienti/${id}`, editor);
		const bytes = jpeg(1000);
		const response = await save(id, { name: 'Panna di soia' }, { version: '1', photo: bytes });
		expect(response.status).toBe(303);
		expect(response.headers.get('location')).toBe(`/ingredienti/${id}`);
		const served = await photo();
		expect(served.headers.get('content-type')).toBe('image/jpeg');
		expect(Buffer.from(await served.arrayBuffer()).equals(bytes)).toBe(true);
		expect(await (await site.get(`/ingredienti/${id}`)).text()).toContain('Panna di soia');
		expect((await site.get('/ingredienti/panna-di-soia')).status).toBe(404);

		const removed = { version: '2', photo_removed: '1' };
		expect((await save(id, { name: 'Panna di soia' }, removed)).status).toBe(303);
		expect((await photo()).status).toBe(404);
	});

	test('refuses an old version and a taken name', async () => {
		const stored = () =>
			query(
				site.statePath,
				'select id, name || version as value from ingredient union all select id, detail from activity'
			);
		expect((await save('cipolla', { name: 'Cipolla' }, { version: '1' })).status).toBe(303);
		const before = await stored();
		const late = await save('cipolla', { name: 'Tardi' }, { version: '1' });
		expect(late.status).toBe(409);
		expect(await late.text()).toContain('Nel frattempo questo ingrediente è stato modificato');
		const taken = await save('cipolla', { name: 'aglio' }, { version: '2' });
		expect(taken.status).toBe(400);
		expect(await taken.text()).toContain('href="/modifica/ingrediente/cipolla/name"');
		expect(await stored()).toEqual(before);
	});
});
