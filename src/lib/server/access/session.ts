import type { Cookies } from '@sveltejs/kit';
import { and, eq, gt, isNull, lte } from 'drizzle-orm';
import type { Db } from '../db/index.ts';
import { session, user } from '../db/schema.ts';
import { isOwner } from './config.ts';
import { hashToken, newToken } from './tokens.ts';

const cookieName = 'session';
const maxAge = 365 * 24 * 60 * 60;

/** Signs a user in, in the database and in the browser. Also deletes the expired sessions of everyone. */
export async function createSession(db: Db, cookies: Cookies, userId: number) {
	const token = newToken();
	const now = Date.now();
	await db.batch([
		db.delete(session).where(lte(session.expiresAt, new Date(now))),
		db.insert(session).values({
			tokenHash: await hashToken(token),
			userId,
			expiresAt: new Date(now + maxAge * 1000)
		})
	]);
	// SvelteKit's defaults: `HttpOnly`, `SameSite=Lax`, the whole site, `Secure` except on http://localhost.
	cookies.set(cookieName, token, { maxAge });
}

/** The user of the session of the browser, if it is valid and the user is not blocked. */
export async function readSession(db: Db, cookies: Cookies): Promise<App.Locals['user']> {
	const token = cookies.get(cookieName);
	if (!token) return undefined;
	const found = await db
		.select({ id: user.id, email: user.email })
		.from(session)
		.innerJoin(user, eq(user.id, session.userId))
		.where(
			and(
				eq(session.tokenHash, await hashToken(token)),
				gt(session.expiresAt, new Date()),
				isNull(user.blockedAt)
			)
		)
		.get();
	return found && { id: found.id, isOwner: isOwner(found.email) };
}

/** Signs the browser out. */
export async function deleteSession(db: Db, cookies: Cookies) {
	const token = cookies.get(cookieName);
	if (token) await db.delete(session).where(eq(session.tokenHash, await hashToken(token)));
	cookies.delete(cookieName);
}
