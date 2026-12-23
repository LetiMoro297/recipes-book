import { listCards, listIngredientCards } from '../../lib/server/catalog.ts';
import { getDb } from '../../lib/server/db/site.ts';

export const load = async () => {
	const db = getDb();
	const cards = await listCards(db);
	const ids = cards.flatMap((card) => card.ingredients.map((i) => i.id));
	return { cards, ingredients: await listIngredientCards(db, ids) };
};
