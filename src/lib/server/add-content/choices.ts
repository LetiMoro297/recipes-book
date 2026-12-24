import { asc } from 'drizzle-orm';
import type { Choices } from '../../add-content/choices.ts';
import { byName } from '../../sort.ts';
import type { Db } from '../db/index.ts';
import { course, ingredient, ingredientCategory, tool, unit } from '../db/schema.ts';

/** The options of the choice fields, from the database only: courses and categories in file order, the rest by name. */
export async function readChoices(db: Db): Promise<Choices> {
	const ordered = (t: typeof course | typeof ingredientCategory) =>
		db.select({ id: t.id, name: t.name }).from(t).orderBy(asc(t.position));
	const named = (t: typeof tool | typeof ingredient) =>
		db.select({ id: t.id, name: t.name }).from(t);
	const [courses, categories, units, tools, ingredients] = await db.batch([
		ordered(course),
		ordered(ingredientCategory),
		db.select({ id: unit.id, name: unit.name, plural: unit.plural }).from(unit),
		named(tool),
		named(ingredient)
	]);
	return {
		courses,
		categories,
		units: units.sort(byName).map(({ plural, ...u }) => ({ ...u, ...(plural && { plural }) })),
		tools: tools.sort(byName),
		ingredients: ingredients.sort(byName)
	};
}
