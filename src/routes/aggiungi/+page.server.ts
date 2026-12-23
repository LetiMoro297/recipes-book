import { requireCanAdd } from '../../lib/server/access/sign-in.ts';

export const load = ({ locals }) => requireCanAdd(locals);
