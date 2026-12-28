import { expect, it, vi } from 'vitest';
import { accessDb, browser, site } from './test-support.ts';

vi.mock('cloudflare:workers', async () => (await import('./test-support.ts')).site);
const { createSession, deleteSession, readSession } = await import('./session.ts');
const { requireCanAdd, requireCanEdit } = await import('./sign-in.ts');

const { db, query, addUser } = await accessDb();
const read = (token?: string) =>
	readSession(db, browser(token === undefined ? {} : { session: token }).cookies);

it('creates a session of one year, holding only the hash of the cookie', async () => {
	await addUser(1);
	const { cookies, jar, options } = browser();
	const before = Date.now() / 1000;
	await createSession(db, cookies, 1);
	const token = jar.get('session')!;
	expect(token).toMatch(/^[\w-]{43}$/);
	expect(options.get('session')).toEqual({ maxAge: 365 * 24 * 60 * 60 });
	const stored = await query('select * from session order by expires_at desc');
	expect(JSON.stringify([stored, await query('select * from user')])).not.toContain(token);
	const days = ((stored[0].expires_at as number) - before) / 86_400;
	expect(days).toBeCloseTo(365, 2);
	expect(await readSession(db, cookies)).toEqual({
		id: 1,
		name: 'U1',
		givenName: null,
		isOwner: false,
		canAdd: true,
		canEdit: false
	});
});

it('deletes the expired sessions at a sign-in, and only those', async () => {
	await addUser(1, undefined, -1);
	await addUser(2);
	await createSession(db, browser().cookies, 1);
	expect(await query('select user_id from session order by user_id')).toEqual([
		{ user_id: 1 },
		{ user_id: 2 }
	]);
	expect(await read('token1')).toBeUndefined();
});

it('has no user without a cookie, with a made-up one or an expired session', async () => {
	await addUser(1, undefined, -1);
	for (const token of [undefined, '', 'made-up', 'token1'])
		expect(await read(token)).toBeUndefined();
});

it('has no user once blocked, with the session still open', async () => {
	const token = await addUser(1);
	expect(await read(token)).toMatchObject({ id: 1, isOwner: false, canAdd: true });
	await query('update user set blocked_at = 1');
	expect(await read(token)).toBeUndefined();
});

it('knows the owner ignoring case, from the configuration of the moment', async () => {
	const token = await addUser(1, 'owner@EXAMPLE.com');
	expect(await read(token)).toMatchObject({ id: 1, isOwner: true, canAdd: true });
	site.env.OWNER_EMAIL = 'other@example.com';
	expect(await read(token)).toMatchObject({ id: 1, isOwner: false, canAdd: true });
});

it('signs out: the old cookie is useless, the other sessions stay', async () => {
	const token = await addUser(1);
	const other = await addUser(2);
	const { cookies, jar } = browser({ session: token });
	await deleteSession(db, cookies);
	expect(jar.has('session')).toBe(false);
	expect(await read(token)).toBeUndefined();
	expect(await read(other)).toBeDefined();
});

it('lets who has the level add or edit add, edit alone edit, and the owner both whatever the level, at once', async () => {
	const guest = await addUser(1);
	const owner = await addUser(2, 'owner@example.com');
	for (const [level, canAdd, canEdit] of [
		['read', false, false],
		['add', true, false],
		['edit', true, true]
	] as const) {
		await query(`update user set level = '${level}'`);
		expect(await read(guest), level).toMatchObject({ canAdd, canEdit });
		expect(await read(owner), level).toMatchObject({ canAdd: true, canEdit: true });
	}
});

it('never treats the owner as blocked', async () => {
	const token = await addUser(1, 'owner@example.com');
	await query('update user set blocked_at = 1');
	expect(await read(token)).toMatchObject({ id: 1, isOwner: true, canAdd: true });
});

it('logs each sign-in with its time', async () => {
	await addUser(1);
	const before = Math.floor(Date.now() / 1000);
	await createSession(db, browser().cookies, 1);
	const [entry, ...rest] = await query('select * from activity');
	expect(rest).toEqual([]);
	expect(entry).toMatchObject({ action: 'sign_in', user_id: 1, target_user_id: null });
	expect(entry.at as number).toBeGreaterThanOrEqual(before);
});

it('refuses the add pages to who cannot add, and to visitors', () => {
	const user = { id: 1, name: 'U1', givenName: null, isOwner: false, canAdd: true, canEdit: false };
	expect(() => requireCanAdd({ user })).not.toThrow();
	for (const locals of [{ user: { ...user, canAdd: false } }, {}])
		expect(() => requireCanAdd(locals)).toThrow(expect.objectContaining({ status: 404 }));
});

it('refuses the edit pages to who cannot edit, and to visitors', () => {
	const user = { id: 1, name: 'U1', givenName: null, isOwner: false, canAdd: true, canEdit: true };
	expect(() => requireCanEdit({ user })).not.toThrow();
	for (const locals of [{ user: { ...user, canEdit: false } }, {}])
		expect(() => requireCanEdit(locals)).toThrow(expect.objectContaining({ status: 404 }));
});
