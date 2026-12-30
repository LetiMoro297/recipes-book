import { expect, test } from '@playwright/test';
import { content, ownerEmail, query, serve, signIn } from './support.ts';

test.describe('managing the lists', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	let owner: string;

	test.beforeAll(async () => {
		site = await serve(
			content({ torta: { title: 'Torta', tools: ['forno'] } }, { aglio: 'Aglio' }),
			[],
			{ OWNER_EMAIL: ownerEmail }
		);
		owner = await signIn(site.statePath, { email: ownerEmail, level: 'read' });
	});
	test.afterAll(() => site.stop());

	const post = (path: string, form: Record<string, string>, cookie = owner) =>
		fetch(site.url + path, {
			method: 'POST',
			headers: { Cookie: cookie, Origin: site.url, Accept: 'text/html' },
			body: new URLSearchParams(form),
			redirect: 'manual'
		});
	const text = async (path: string) => (await site.get(path, owner)).text();
	const toMove = { list: 'portate', id: 'dolce', direction: 'up' };

	test('does not exist for other users, nor for unknown entries', async () => {
		const editor = await signIn(site.statePath, { email: 'e@example.com', level: 'edit' });
		for (const path of ['/gestione', '/gestione/strumenti/forno']) {
			expect((await site.get(path, editor)).status, path).toBe(404);
			expect((await site.get(path, owner)).status, path).toBe(200);
		}
		for (const [path, form] of [
			['/gestione?/move', toMove],
			['/gestione/strumenti/forno?/rename', { name: 'Fornetto' }],
			['/gestione/strumenti/pentola?/delete', {}]
		] as const)
			expect((await post(path, form, editor)).status, path).toBe(404);
		for (const path of ['/gestione/portate/nope', '/gestione/altro/primo'])
			expect((await site.get(path, owner)).status, path).toBe(404);
		expect((await post('/gestione/portate/nope?/rename', { name: 'X' })).status).toBe(404);
		expect(await query(site.statePath, 'select name from tool order by id')).toEqual([
			{ name: 'Forno' },
			{ name: 'Pentola' }
		]);
	});

	test('renames, merges and reorders', async () => {
		const renamed = await post('/gestione/strumenti/pentola?/rename', { name: 'tegame' });
		expect(renamed.status).toBe(303);
		expect(renamed.headers.get('location')).toBe('/gestione');

		expect((await post('/gestione/strumenti/forno?/delete', {})).status).toBe(400);
		const merged = await post('/gestione/strumenti/forno?/delete', { replacement: 'pentola' });
		expect(merged.status).toBe(303);
		expect(await text('/gestione')).not.toContain('Forno');
		expect(await text('/ricette/torta')).toContain('Tegame');

		expect((await post('/gestione?/move', toMove)).status).toBe(200);
		// The options of the wizard, in the data of its page.
		const wizard = await (await site.get('/aggiungi/ricetta/course')).text();
		const courses = wizard.match(/courses:\s*\[.*?\]/s)?.[0] ?? '';
		expect([...courses.matchAll(/name:\s*"([^"]*)"/g)].map((m) => m[1])).toEqual([
			'Dolce',
			'Primo'
		]);
	});
});
