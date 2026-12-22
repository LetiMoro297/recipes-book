import { expect, it, vi } from 'vitest';
import { accessDb, browser, site } from './test-support.ts';

vi.mock('cloudflare:workers', async () => (await import('./test-support.ts')).site);
const { createSession, deleteSession, readSession } = await import('./session.ts');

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
	expect(await readSession(db, cookies)).toEqual({ id: 1, isOwner: false });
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
	expect(await read(token)).toEqual({ id: 1, isOwner: false });
	await query('update user set blocked_at = 1');
	expect(await read(token)).toBeUndefined();
});

it('knows the owner ignoring case, from the configuration of the moment', async () => {
	const token = await addUser(1, 'owner@EXAMPLE.com');
	expect(await read(token)).toEqual({ id: 1, isOwner: true });
	site.env.OWNER_EMAIL = 'other@example.com';
	expect(await read(token)).toEqual({ id: 1, isOwner: false });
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
