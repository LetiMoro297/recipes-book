import { redirect } from '@sveltejs/kit';
import { deleteSession } from '../../lib/server/access/session.ts';
import { getDb } from '../../lib/server/db/site.ts';
import { signInPath } from '../../lib/urls.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ cookies }) => {
	await deleteSession(getDb(), cookies);
	redirect(303, signInPath);
};
