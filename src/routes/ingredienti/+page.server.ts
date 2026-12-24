import { listIngredients } from '../../lib/server/catalog.ts';
import { getDb } from '../../lib/server/db/site.ts';

export const load = async () => ({ ingredients: await listIngredients(getDb()) });
