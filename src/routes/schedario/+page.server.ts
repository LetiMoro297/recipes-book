import { listCards } from '../../lib/server/catalog.ts';
import { getDb } from '../../lib/server/db/index.ts';

export const load = () => ({ cards: listCards(getDb()) });
