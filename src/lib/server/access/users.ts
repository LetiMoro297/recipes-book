import { and, eq, isNotNull, isNull, ne, sql, type SQL } from 'drizzle-orm';
import type { Level } from '../../content-codes.ts';
import type { Db } from '../db/index.ts';
import { activity, user } from '../db/schema.ts';
import { isOwner } from './config.ts';

/** The query of the registered users, to be ordered by `listedUsers`. */
export const userRows = (db: Db) =>
	db
		.select({
			id: user.id,
			name: user.name,
			email: user.email,
			level: user.level,
			blockedAt: user.blockedAt
		})
		.from(user);

/** The owner first, then the others by name, ignoring case. */
export const listedUsers = (rows: Awaited<ReturnType<typeof userRows>>) =>
	rows
		.map(({ blockedAt, ...row }) => ({
			...row,
			blocked: !!blockedAt,
			isOwner: isOwner(row.email)
		}))
		.sort(
			(a, b) =>
				Number(b.isOwner) - Number(a.isOwner) ||
				a.name.localeCompare(b.name, 'it', { sensitivity: 'accent' })
		);

/**
 * Changes a user and logs it, together, only if `differs` says there is something to change. False for the owner, who
 * cannot be changed; a user that does not exist is left alone.
 */
async function change(
	db: Db,
	by: number,
	id: number,
	action: 'level' | 'block' | 'unblock',
	differs: SQL,
	values: Partial<typeof user.$inferInsert>
) {
	const target = await db.select({ email: user.email }).from(user).where(eq(user.id, id)).get();
	if (!target) return true;
	if (isOwner(target.email)) return false;
	const now = Math.floor(Date.now() / 1000);
	await db.batch([
		// The values are every column of the table, in order.
		db.insert(activity).select(
			sql`select null, ${now}, ${action}, ${by}, ${id}, ${values.level ?? null} from ${user}
				where ${and(eq(user.id, id), differs)}`
		),
		db
			.update(user)
			.set(values)
			.where(and(eq(user.id, id), differs))
	]);
	return true;
}

export const setLevel = (db: Db, by: number, id: number, level: Level) =>
	change(db, by, id, 'level', ne(user.level, level), { level });
export const blockUser = (db: Db, by: number, id: number) =>
	change(db, by, id, 'block', isNull(user.blockedAt), { blockedAt: new Date() });
export const unblockUser = (db: Db, by: number, id: number) =>
	change(db, by, id, 'unblock', isNotNull(user.blockedAt), { blockedAt: null });
