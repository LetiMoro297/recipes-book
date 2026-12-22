import { redirect } from '@sveltejs/kit';
import { signInErrors, type SignInError } from '../../lib/labels.ts';
import { accessConfig } from '../../lib/server/access/config.ts';
import { startSignIn } from '../../lib/server/access/sign-in.ts';

export const load = ({ locals, url }) => {
	if (locals.user) redirect(303, '/');
	const code = url.searchParams.get('errore') ?? '';
	return {
		// The layout data stays the same when an expired session leads here without a reload: hide its menu.
		isOwner: undefined,
		configured: !!accessConfig(),
		error: Object.hasOwn(signInErrors, code) ? signInErrors[code as SignInError] : undefined
	};
};

export const actions = { default: (event) => startSignIn(event) };
