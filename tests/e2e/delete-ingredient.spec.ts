import { expect, test } from '@playwright/test';
import { content, ownerEmail, query, serve, signIn } from './support.ts';

test.describe('deleting an ingredient', () => {
	let site: Awaited<ReturnType<typeof serve>>;

	test.beforeAll(async () => {
		site = await serve(content({ pasta: 'Pasta' }, { aglio: 'Aglio' }), [], {
			OWNER_EMAIL: ownerEmail
		});
	});
	test.afterAll(() => site.stop());

	const post = (path: string, cookie: string, body = new FormData()) =>
		fetch(`${site.url}${path}`, {
			method: 'POST',
			headers: { Cookie: cookie, Origin: site.url, Accept: 'text/html' },
			body,
			redirect: 'manual'
		});

	test('is for the owner only, leaves the recipe incomplete and is undone by adding it again', async () => {
		const editor = await signIn(site.statePath, { email: 'e@example.com', level: 'edit' });
		const owner = await signIn(site.statePath, { email: ownerEmail, level: 'read' });
		const page = async (path: string, cookie = editor) => (await site.get(path, cookie)).text();
		expect(await page('/ingredienti/aglio')).not.toContain('Elimina');
		expect(await page('/ingredienti/aglio', owner)).toContain('1 ricetta usa questo ingrediente');
		expect((await post('/ingredienti/aglio?/delete', editor)).status).toBe(404);

		const response = await post('/ingredienti/aglio?/delete', owner);
		expect(response.status).toBe(303);
		expect(response.headers.get('location')).toBe('/ingredienti');
		expect(await page('/ingredienti')).toContain('Nessun ingrediente.');
		expect(await page('/ingredienti/aglio', owner)).toContain('Ingrediente mancante!');
		expect((await site.get('/modifica/ingrediente/aglio/riepilogo', editor)).status).toBe(404);
		expect(await page('/ricette/pasta')).toContain('Manca un ingrediente: Aglio.');
		expect(await page('/schedario')).toContain('data-missing');
		expect((await post('/ingredienti/aglio?/delete', owner)).status).toBe(404);
		expect(
			await query(site.statePath, "select detail from activity where action = 'delete_ingredient'")
		).toEqual([{ detail: 'aglio' }]);

		const [{ id }] = await query(site.statePath, 'select id from ingredient_category limit 1');
		const form = new FormData();
		form.set(
			'draft',
			JSON.stringify({
				name: 'Aglio',
				category: id,
				cost: 'low',
				diet: 'vegan',
				allergens: ['none']
			})
		);
		const added = await post('/aggiungi/ingrediente/riepilogo?/save', editor, form);
		expect(added.status).toBe(303);
		expect(added.headers.get('location')).toBe('/ingredienti/aglio');
		expect(await page('/ricette/pasta')).not.toContain('Manca un ingrediente');
		expect(await page('/schedario')).not.toContain('data-missing');
	});
});
