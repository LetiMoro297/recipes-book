import { expect, it, vi } from 'vitest';
import { accessDb } from './test-support.ts';

vi.mock('cloudflare:workers', async () => (await import('./test-support.ts')).site);
const { blockUser, listedUsers, setLevel, unblockUser, userRows } = await import('./users.ts');

const { db, query, addUser } = await accessDb();
const log = () => query('select action, user_id, target_user_id, detail from activity order by id');
const stored = () => query('select id, level, blocked_at is not null as blocked from user');
const entry = (action: string, detail: string | null = null) => ({
	action,
	user_id: 1,
	target_user_id: 2,
	detail
});

it('lists the owner first, then the others by name ignoring case', async () => {
	await addUser(1);
	await addUser(2);
	await addUser(3, 'owner@example.com');
	await query("update user set name = 'zoe' where id = 1");
	await query("update user set name = 'Anna', blocked_at = 1 where id = 2");
	expect(listedUsers(await userRows(db))).toMatchObject([
		{ id: 3, isOwner: true, blocked: false },
		{ id: 2, name: 'Anna', isOwner: false, blocked: true },
		{ id: 1, name: 'zoe', level: 'add', blocked: false }
	]);
});

it('changes level and block, logging each change once', async () => {
	await addUser(1, 'owner@example.com');
	await addUser(2);
	for (let i = 0; i < 2; i++) await setLevel(db, 1, 2, 'read');
	for (let i = 0; i < 2; i++) await blockUser(db, 1, 2);
	expect((await stored())[1]).toEqual({ id: 2, level: 'read', blocked: 1 });
	for (let i = 0; i < 2; i++) await unblockUser(db, 1, 2);
	expect((await stored())[1]).toEqual({ id: 2, level: 'read', blocked: 0 });
	expect(await log()).toEqual([entry('level', 'read'), entry('block'), entry('unblock')]);
});

it('refuses the owner as a target and ignores an unknown user', async () => {
	await addUser(1, 'owner@example.com');
	const before = await stored();
	expect(await setLevel(db, 1, 1, 'read')).toBe(false);
	expect(await blockUser(db, 1, 1)).toBe(false);
	expect(await unblockUser(db, 1, 1)).toBe(false);
	expect(await blockUser(db, 1, 99)).toBe(true);
	expect(await stored()).toEqual(before);
	expect(await log()).toEqual([]);
});
