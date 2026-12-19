import { formatAmount, scaleQuantity } from './recipe-view.ts';

type Unit = { name: string; plural: string | null };
type Line = { id: string; name: string; quantity: number | null; unit: Unit | null };

/**
 * One row per ingredient, in the order of its first line. The quantities of the lines with the
 * same unit are summed over all groups, then scaled to `servings` and formatted once; the amounts
 * of different units are joined. `amount` is '' when no line of the ingredient has a quantity.
 */
export const shoppingList = (lines: Line[], servings: number, recipeServings: number) => {
	const rows = new Map<
		string,
		{ name: string; sums: Map<string | null, { unit: Unit | null; quantity: number }> }
	>();
	for (const line of lines) {
		const row = rows.get(line.id) ?? { name: line.name, sums: new Map() };
		rows.set(line.id, row);
		if (line.quantity === null) continue;
		const key = line.unit?.name ?? null;
		const sum = row.sums.get(key) ?? { unit: line.unit, quantity: 0 };
		sum.quantity += line.quantity;
		row.sums.set(key, sum);
	}
	return [...rows].map(([id, { name, sums }]) => ({
		id,
		name,
		amount: [...sums.values()]
			.map(({ unit, quantity }) =>
				formatAmount(scaleQuantity(quantity, servings, recipeServings), unit)
			)
			.join(' + ')
	}));
};
