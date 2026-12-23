import { and, asc, eq, gt } from 'drizzle-orm';
import type { Db } from '../db/index.ts';
import { invite } from '../db/schema.ts';
import { hashToken, newToken } from './tokens.ts';

const validity = 7 * 24 * 60 * 60 * 1000;

/** Makes an invite and returns its token, which is not stored. */
export async function createInvite(db: Db, recipient: string) {
	const token = newToken();
	const expiresAt = new Date(Date.now() + validity);
	await db.insert(invite).values({ tokenHash: await hashToken(token), recipient, expiresAt });
	return token;
}

/** The invites that can still be used, soonest expiry first. */
export const openInvites = (db: Db) =>
	db
		.select({ id: invite.id, recipient: invite.recipient, expiresAt: invite.expiresAt })
		.from(invite)
		.where(gt(invite.expiresAt, new Date()))
		.orderBy(asc(invite.expiresAt), asc(invite.id));

export const revokeInvite = (db: Db, id: number) => db.delete(invite).where(eq(invite.id, id));

export const isValidInvite = async (db: Db, token: string) =>
	!!(await db
		.select({ id: invite.id })
		.from(invite)
		.where(and(eq(invite.tokenHash, await hashToken(token)), gt(invite.expiresAt, new Date())))
		.get());
