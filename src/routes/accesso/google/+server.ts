import { redirect } from '@sveltejs/kit';
import type { SignInError } from '../../../lib/labels.ts';
import { accessConfig } from '../../../lib/server/access/config.ts';
import { readIdentity } from '../../../lib/server/access/google.ts';
import { createSession } from '../../../lib/server/access/session.ts';
import { admit, googleReturnUrl, takePending } from '../../../lib/server/access/sign-in.ts';
import { getDb } from '../../../lib/server/db/site.ts';
import { signInPath } from '../../../lib/urls.ts';
import type { RequestHandler } from './$types';

const refuse = (error: SignInError) => redirect(303, `${signInPath}?errore=${error}`);

export const GET: RequestHandler = async ({ url, cookies }) => {
	const config = accessConfig();
	const pending = takePending(cookies, url.searchParams.get('state'));
	const code = url.searchParams.get('code');
	if (!config || !pending || !code) return refuse('google');
	const redirectUri = googleReturnUrl(url);
	const identity = await readIdentity(config, { code, redirectUri, nonce: pending.nonce });
	if (!identity) return refuse('google');
	const admitted = await admit(getDb(), identity, pending.invite);
	if (typeof admitted === 'string') return refuse(admitted);
	await createSession(getDb(), cookies, admitted);
	redirect(303, '/');
};
