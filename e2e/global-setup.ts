import { signIn } from './support.ts';

/** Signs the `request` of the tests in to the shared server, which is already running. */
export default async () => {
	await signIn('data/e2e-d1', { token: process.env.E2E_SESSION });
};
