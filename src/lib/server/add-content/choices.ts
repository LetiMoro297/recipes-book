import { asc } from 'drizzle-orm';
import type { Choices } from '../../add-content/choices.ts';
import { byName } from '../../sort.ts';
import type { Db } from '../db/index.ts';
import { course, ingredient, ingredientCategory, tool, unit } from '../db/schema.ts';

/** The options of the choice fields, from the database only: courses and categories in file order, the rest by name. */
export function readChoices(db: Db): Choices {
	const ordered = (t: typeof course | typeof ingredientCategory) =>
		db.select({ id: t.id, name: t.name }).from(t).orderBy(asc(t.position)).all();
	const named = (t: typeof tool | typeof ingredient) =>
		db.select({ id: t.id, name: t.name }).from(t).all().sort(byName);
	return {
		courses: ordered(course),
		categories: ordered(ingredientCategory),
		units: db
			.select({ id: unit.id, name: unit.name, plural: unit.plural })
			.from(unit)
			.all()
			.sort(byName)
			.map(({ plural, ...u }) => ({ ...u, ...(plural && { plural }) })),
		tools: named(tool),
		ingredients: named(ingredient)
	};
}
