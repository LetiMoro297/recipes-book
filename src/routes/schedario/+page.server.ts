import { listCards } from '../../lib/server/catalog.ts';
import { getDb } from '../../lib/server/db/site.ts';

export const load = async () => ({ cards: await listCards(getDb()) });
