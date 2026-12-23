import { render } from 'svelte/server';
import { expect, it, vi } from 'vitest';
import { accessDb, browser, event, outcome, site } from '../../lib/server/access/test-support.ts';

vi.mock(
	'cloudflare:workers',
	async () => (await import('../../lib/server/access/test-support.ts')).site
);
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => site.db }));
const { load, actions } = await import('./+page.server.ts');
const { readSession } = await import('../../lib/server/access/session.ts');
const { default: Page } = await import('./+page.svelte');

const { db, query, addUser, addInvite } = await accessDb();
const locals = { user: { id: 1, isOwner: true, canAdd: true } };
const other = { user: { id: 2, isOwner: false, canAdd: true } };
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

const act = (name: 'level' | 'block' | 'unblock', form: Record<string, string>, as = locals) =>
	outcome(() => actions[name](event('/utenti', { locals: as, form })));
/** The owner (id 1), "zoe" (2) and "Anna" (3, blocked), each with a session. */
const addUsers = async () => {
	await addUser(1, 'owner@example.com');
	const zoe = await addUser(2);
	await addUser(3);
	await query("update user set name = 'zoe' where id = 2");
	await query("update user set name = 'Anna', blocked_at = 1 where id = 3");
	return zoe;
};
const stored = () => query('select * from user order by id');
const rowOf = (body: string, name: string) =>
	body.match(/<li[\s>][\s\S]*?<\/li>/g)!.find((row) => row.includes(`<strong>${name}</strong>`))!;

it('lists the users with their email, the owner first and without controls', async () => {
	await addUsers();
	const body = await show();
	expect(body).toContain('>Utenti</h2>');
	expect(listed(body)).toEqual(['U1', 'Anna', 'zoe']);
	expect(rowOf(body, 'U1')).toContain('owner@example.com');
	expect(rowOf(body, 'U1')).toContain('Proprietario');
	expect(rowOf(body, 'U1')).not.toContain('<form');
	expect(rowOf(body, 'Anna')).toContain('u3@example.com');
	expect(rowOf(body, 'Anna')).toContain('Bloccato');
	expect(rowOf(body, 'Anna')).toContain('action="?/unblock"');
	expect(rowOf(body, 'Anna')).toContain('>Sblocca<');
});

it('has for each user the three levels and controls named after them', async () => {
	await addUsers();
	const row = rowOf(await show(), 'zoe');
	for (const label of ['Solo lettura', 'Lettura e aggiunta', 'Lettura, aggiunta e modifica'])
		expect(row).toContain(`${label}</option>`);
	expect(row).toMatch(/<option value="add" selected[^>]*>/);
	for (const name of ['Livello di zoe', 'Salva il livello di zoe', 'Blocca zoe'])
		expect(row).toContain(`aria-label="${name}"`);
});

it('changes a level and refuses a wrong one', async () => {
	await addUsers();
	expect(await act('level', { id: '2', level: 'read' })).toBeUndefined();
	expect(rowOf(await show(), 'zoe')).toMatch(/<option value="read" selected[^>]*>/);
	for (const level of ['admin', ''])
		expect(await act('level', { id: '2', level })).toMatchObject({ status: 400 });
	expect((await stored())[1].level).toBe('read');
});

it('blocks, closing the open session, and unblocks keeping the level', async () => {
	const token = await addUsers();
	const read = () => readSession(db, browser({ session: token }).cookies);
	await act('level', { id: '2', level: 'edit' });
	await act('block', { id: '2' });
	expect(await read()).toBeUndefined();
	expect(rowOf(await show(), 'zoe')).toContain('>Sblocca<');
	await act('unblock', { id: '2' });
	expect(await read()).toMatchObject({ id: 2, canAdd: true });
	expect((await stored())[1].level).toBe('edit');
});

it('changes nothing for another user, the owner as target or an unknown id', async () => {
	await addUsers();
	const before = await stored();
	const forms = [
		['level', { level: 'read' }],
		['block', {}],
		['unblock', {}]
	] as const;
	for (const [name, form] of forms) {
		expect(await act(name, { ...form, id: '3' }, other)).toMatchObject({ status: 404 });
		expect(await act(name, { ...form, id: '1' })).toMatchObject({ status: 400 });
		for (const id of ['99', 'nope']) expect(await act(name, { ...form, id })).toBeUndefined();
	}
	expect(await stored()).toEqual(before);
	expect(await query('select * from activity')).toEqual([]);
});

it('gives the page no entry of the log', async () => {
	await addUsers();
	await act('block', { id: '2' });
	const data = await outcome(() => load(event('/utenti', { locals })));
	expect(Object.keys(data)).toEqual(['users', 'invites']);
	expect(Object.keys((data.users as object[])[0]).sort()).toEqual([
		'blocked',
		'email',
		'id',
		'isOwner',
		'level',
		'name'
	]);
});
