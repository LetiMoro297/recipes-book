import { listIngredients } from '../../lib/server/catalog.ts';
import { getDb } from '../../lib/server/db/index.ts';

export const load = () => ({ ingredients: listIngredients(getDb()) });
