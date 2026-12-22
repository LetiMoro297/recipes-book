import { listCards, listIngredientCards } from '../../lib/server/catalog.ts';
import { getDb } from '../../lib/server/db/index.ts';

export const load = () => {
	const db = getDb();
	const cards = listCards(db);
	const ids = cards.flatMap((card) => card.ingredients.map((i) => i.id));
	return { cards, ingredients: listIngredientCards(db, ids) };
};
