import { readChoices } from '../../../lib/server/add-content/choices.ts';
import { getDb } from '../../../lib/server/db/index.ts';

/** The options of every screen of the kind: the only database read of the flow. */
export const load = () => ({ choices: readChoices(getDb()) });
