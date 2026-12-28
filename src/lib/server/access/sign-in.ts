import { error, fail, redirect, type Cookies, type RequestEvent } from '@sveltejs/kit';
import { eq, sql } from 'drizzle-orm';
import type { SignInError } from '../../labels.ts';
import { googleReturnPath } from '../../urls.ts';
import type { Db } from '../db/index.ts';
import { invite, user } from '../db/schema.ts';
import { accessConfig, isOwner } from './config.ts';
import { authorizationUrl, type Identity } from './google.ts';
import { hashToken, newToken } from './tokens.ts';

/** A sign-in in progress, kept by the browser until it is back from Google. */
type Pending = { state: string; nonce: string; invite?: string };
const cookieName = 'google';

export const googleReturnUrl = (url: URL) => url.origin + googleReturnPath;

/** The form action that sends the browser to Google, carrying the token of the invite if there is one. */
export function startSignIn({ url, cookies }: RequestEvent, invite?: string) {
	const config = accessConfig();
	if (!config) return fail(503);
	const state = newToken();
	const nonce = newToken();
	// The token is whatever is in the address: cut, so it always fits in a cookie.
	const pending: Pending = { state, nonce, invite: invite?.slice(0, 100) };
	cookies.set(cookieName, JSON.stringify(pending), { path: googleReturnPath, maxAge: 600 });
	const redirectUri = googleReturnUrl(url);
	redirect(303, authorizationUrl(config, { redirectUri, state, nonce }), { external: true });
}

/** The sign-in in progress of this browser, which can be read once; `undefined` if `state` is not its own. */
export function takePending(cookies: Cookies, state: string | null): Pending | undefined {
	const value = cookies.get(cookieName);
	cookies.delete(cookieName, { path: googleReturnPath });
	try {
		const pending = JSON.parse(value ?? '') as Pending;
		return state && pending.state === state ? pending : undefined;
	} catch {
		return undefined;
	}
}

/** The id of the user to sign in, registering them if they may enter, or why they may not. */
export async function admit(
	db: Db,
	{ googleId, email, name, givenName }: Identity,
	inviteToken?: string
): Promise<number | SignInError> {
	const update = () =>
		db
			.update(user)
			.set({ email, name, givenName: givenName ?? null })
			.where(eq(user.googleId, googleId))
			.returning({ id: user.id, blockedAt: user.blockedAt })
			.get();
	let found = await update();
	if (!found) {
		if (isOwner(email)) {
			await db
				.insert(user)
				.values({ googleId, email, name, givenName, createdAt: new Date() })
				.onConflictDoNothing();
		} else if (inviteToken) {
			await useInvite(db, { googleId, email, name, givenName }, await hashToken(inviteToken));
		} else return 'invito';
		found = await update();
	}
	if (!found) return 'invito';
	return found.blockedAt && !isOwner(email) ? 'bloccato' : found.id;
}

/** Registers a user only if the invite is valid, and uses it up: one batch, so two people cannot both get in. */
const useInvite = (db: Db, { googleId, email, name, givenName }: Identity, tokenHash: string) => {
	const now = Math.floor(Date.now() / 1000);
	return db.batch([
		// The values are every column of the table, in order.
		db
			.insert(user)
			.select(
				sql`select null, ${googleId}, ${email}, ${name}, ${now}, null, 'add', ${givenName ?? null}
				where exists (select 1 from ${invite} where token_hash = ${tokenHash} and expires_at > ${now})`
			)
			.onConflictDoNothing(),
		db.delete(invite).where(eq(invite.tokenHash, tokenHash))
	]);
};

/** Pages and actions of the owner do not exist for anyone else. */
export function requireOwner({ user }: App.Locals) {
	if (!user?.isOwner) error(404);
}

/** The add pages do not exist for who can only read. */
export function requireCanAdd({ user }: App.Locals) {
	if (!user?.canAdd) error(404);
}

/** The edit pages do not exist for who cannot edit. */
export function requireCanEdit({ user }: App.Locals) {
	if (!user?.canEdit) error(404);
}
