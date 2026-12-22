import { render } from 'svelte/server';
import { expect, it, vi } from 'vitest';
import { accessDb, event, outcome, site } from '../../lib/server/access/test-support.ts';

vi.mock(
	'cloudflare:workers',
	async () => (await import('../../lib/server/access/test-support.ts')).site
);
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => site.db }));
const { load, actions } = await import('./+page.server.ts');
const { default: Page } = await import('./+page.svelte');

const { query, addInvite } = await accessDb();
const locals = { user: { id: 1, isOwner: true } };
const other = { user: { id: 2, isOwner: false } };
const create = (recipient: string) =>
	outcome(() => actions.create(event('/utenti', { locals, form: { recipient } })));
const revoke = (id: unknown) =>
	outcome(() => actions.revoke(event('/utenti', { locals, form: { id: String(id) } })));
/** The page as shown, after an action when `form` is given. */
const show = async (form: unknown = null) => {
	const data = await outcome(() => load(event('/utenti', { locals })));
	return render(Page, { props: { data, form } as never }).body.replace(/<!--.*?-->/g, '');
};
const listed = (body: string) => [...body.matchAll(/<strong>([^<]*)</g)].map((m) => m[1]);

it('makes an invite, shows its link once and stores only a hash', async () => {
	const form = await create('  Zia Carla ');
	const token = (form.link as string).match(/^http:\/\/localhost:3000\/invito\/([\w-]{43})$/)?.[1];
	expect(token).toBeDefined();
	expect(await show(form)).toContain(form.link);
	const stored = await query('select * from invite');
	expect(JSON.stringify(stored)).not.toContain(token);
	expect(stored[0].recipient).toBe('Zia Carla');
	expect((stored[0].expires_at as number) - Date.now() / 1000).toBeCloseTo(7 * 86_400, -1);
	const again = await show();
	expect(listed(again)).toEqual(['Zia Carla']);
	expect(again).not.toContain('/invito/');
	expect((await create('x'.repeat(60))).link).toBeDefined();
});

it('refuses a wrong name', async () => {
	for (const name of ['', '   ', 'x'.repeat(61)]) {
		const result = await create(name);
		expect(result.status).toBe(400);
		expect(await show(result.data)).toContain(
			"Scrivi per chi è l'invito (al massimo 60 caratteri)."
		);
	}
	expect(await query('select * from invite')).toEqual([]);
});

it('lists only the usable invites, soonest expiry first, with the date', async () => {
	expect(await show()).toContain('Nessun invito aperto.');
	await addInvite('later', 1_800_000_000 - Date.now() / 1000);
	await addInvite('sooner', 60);
	await addInvite('expired', -1);
	const body = await show();
	expect(listed(body)).toEqual(['sooner', 'later']);
	expect(body).toContain('Scade il 15 gennaio 2027');
	expect(body.match(/>Revoca</g)).toHaveLength(2);
	expect(body).not.toContain('Nessun invito aperto.');
});

it('revokes an invite; one that no longer exists changes nothing', async () => {
	await addInvite('a');
	await addInvite('b');
	const [{ id }] = await query("select id from invite where recipient = 'a'");
	for (const value of [id, id, 'nope', '']) expect(await revoke(value)).toBeUndefined();
	expect(await query('select recipient from invite')).toEqual([{ recipient: 'b' }]);
});

it('does not exist for other users, actions included', async () => {
	await addInvite('a');
	const [{ id }] = await query('select id from invite');
	for (const run of [
		() => load(event('/utenti', { locals: other })),
		() => actions.create(event('/utenti', { locals: other, form: { recipient: 'Zia' } })),
		() => actions.revoke(event('/utenti', { locals: other, form: { id: String(id) } }))
	])
		expect(await outcome(run)).toMatchObject({ status: 404 });
	expect(await query('select recipient from invite')).toEqual([{ recipient: 'a' }]);
});
