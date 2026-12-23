import { readChoices } from '../../../lib/server/add-content/choices.ts';
import { requireCanAdd } from '../../../lib/server/access/sign-in.ts';
import { getDb } from '../../../lib/server/db/site.ts';

/** The options of every screen of the kind: the only database read of the flow. */
export const load = async ({ locals }) => {
	requireCanAdd(locals);
	return { choices: await readChoices(getDb()) };
};
