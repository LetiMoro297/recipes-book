import { expect, test } from '@playwright/test';
import { content, ownerEmail, query, serve, signIn } from './support.ts';

test.describe('deleting a recipe', () => {
	let site: Awaited<ReturnType<typeof serve>>;

	test.beforeAll(async () => {
		site = await serve(
			content({ torta: 'Torta', pane: 'Pane' }, { aglio: 'Aglio' }),
			['recipes/torta.webp'],
			{ OWNER_EMAIL: ownerEmail }
		);
	});
	test.afterAll(() => site.stop());

	const remove = (cookie: string) =>
		fetch(`${site.url}/ricette/torta?/delete`, {
			method: 'POST',
			headers: { Cookie: cookie, Origin: site.url, Accept: 'text/html' },
			body: new URLSearchParams(),
			redirect: 'manual'
		});

	test('is for the owner only, and removes the recipe everywhere', async () => {
		const editor = await signIn(site.statePath, { email: 'e@example.com', level: 'edit' });
		const owner = await signIn(site.statePath, { email: ownerEmail, level: 'read' });
		const page = async (cookie: string) => (await site.get('/ricette/torta', cookie)).text();
		expect(await page(editor)).not.toContain('Elimina');
		expect(await page(owner)).toContain('Sì, elimina la ricetta');
		expect((await remove(editor)).status).toBe(404);
		expect((await site.get('/ricette/torta')).status).toBe(200);

		const response = await remove(owner);
		expect(response.status).toBe(303);
		expect(response.headers.get('location')).toBe('/schedario');
		for (const path of [
			'/ricette/torta',
			'/foto/ricette/torta',
			'/modifica/ricetta/torta/riepilogo'
		])
			expect((await site.get(path, owner)).status).toBe(404);
		const cards = await (await site.get('/schedario')).text();
		expect(cards).toContain('/schedario#pane');
		expect(cards).not.toContain('/schedario#torta');
		expect((await remove(owner)).status).toBe(404);
		expect(
			await query(site.statePath, "select detail from activity where action = 'delete_recipe'")
		).toEqual([{ detail: 'torta' }]);
	});
});
