import { sql } from 'drizzle-orm';
import {
	check,
	integer,
	primaryKey,
	real,
	sqliteTable,
	text,
	uniqueIndex,
	type AnySQLiteColumn
} from 'drizzle-orm/sqlite-core';
import { allergens, costs, diets, levels } from '../../content-codes.ts';

// SQLite column types are only affinities: integer ranges also check `typeof`.
const intIn = (col: AnySQLiteColumn, range: string) =>
	sql`typeof(${col}) = 'integer' and ${col} ${sql.raw(range)}`;
const oneOf = (col: AnySQLiteColumn, values: readonly string[]) =>
	sql`${col} in (${sql.raw(values.map((v) => `'${v}'`).join(', '))})`;
const groupCheck = (col: AnySQLiteColumn) => sql`${col} is null or length(trim(${col})) > 0`;
const uniqueName = (table: string, name: AnySQLiteColumn) =>
	uniqueIndex(`${table}_name_unique`).on(sql`lower(${name})`);

// Extensible lists.

export const ingredientCategory = sqliteTable(
	'ingredient_category',
	{
		id: text().primaryKey(),
		name: text().notNull(),
		position: integer().notNull()
	},
	(t) => [uniqueName('ingredient_category', t.name)]
);

export const course = sqliteTable(
	'course',
	{
		id: text().primaryKey(),
		name: text().notNull(),
		position: integer().notNull()
	},
	(t) => [uniqueName('course', t.name)]
);

export const tool = sqliteTable(
	'tool',
	{ id: text().primaryKey(), name: text().notNull() },
	(t) => [uniqueName('tool', t.name)]
);

export const unit = sqliteTable(
	'unit',
	{ id: text().primaryKey(), name: text().notNull(), plural: text() },
	(t) => [uniqueName('unit', t.name)]
);

// Ingredients.

export const ingredient = sqliteTable(
	'ingredient',
	{
		id: text().primaryKey(),
		name: text().notNull(),
		categoryId: text('category_id')
			.notNull()
			.references(() => ingredientCategory.id, { onDelete: 'restrict' }),
		cost: text({ enum: costs }).notNull(),
		diet: text({ enum: diets }).notNull(),
		description: text(),
		photo: text(),
		// Declared free of allergens; false with no `ingredient_allergen` row means "not stated".
		noAllergens: integer('no_allergens', { mode: 'boolean' }).notNull().default(false),
		/** As `recipe.version`. No `check`: drizzle-kit would rebuild `ingredient`. */
		version: integer().notNull().default(1),
		/** Deleted while recipes use it: kept for them, hidden everywhere else. No `check`, as `version`. */
		deleted: integer({ mode: 'boolean' }).notNull().default(false)
	},
	(t) => [
		uniqueName('ingredient', t.name),
		check('ingredient_cost_check', oneOf(t.cost, costs)),
		check('ingredient_diet_check', oneOf(t.diet, diets))
	]
);

// No `ingredient_month` row means available all year.
export const ingredientMonth = sqliteTable(
	'ingredient_month',
	{
		ingredientId: text('ingredient_id')
			.notNull()
			.references(() => ingredient.id, { onDelete: 'cascade' }),
		month: integer().notNull()
	},
	(t) => [
		primaryKey({ columns: [t.ingredientId, t.month] }),
		check('ingredient_month_check', intIn(t.month, 'between 1 and 12'))
	]
);

export const ingredientOrigin = sqliteTable(
	'ingredient_origin',
	{
		ingredientId: text('ingredient_id')
			.notNull()
			.references(() => ingredient.id, { onDelete: 'cascade' }),
		position: integer().notNull(),
		country: text().notNull()
	},
	(t) => [
		primaryKey({ columns: [t.ingredientId, t.position] }),
		uniqueIndex('ingredient_origin_country_unique').on(t.ingredientId, t.country),
		check('ingredient_origin_position_check', intIn(t.position, '>= 0')),
		check('ingredient_origin_country_check', sql`${t.country} glob '[A-Z][A-Z]'`)
	]
);

export const ingredientAllergen = sqliteTable(
	'ingredient_allergen',
	{
		ingredientId: text('ingredient_id')
			.notNull()
			.references(() => ingredient.id, { onDelete: 'cascade' }),
		allergen: text({ enum: allergens }).notNull()
	},
	(t) => [
		primaryKey({ columns: [t.ingredientId, t.allergen] }),
		check('ingredient_allergen_check', oneOf(t.allergen, allergens))
	]
);

// Recipes.

export const recipe = sqliteTable(
	'recipe',
	{
		id: text().primaryKey(),
		title: text().notNull(),
		indexTitle: text('index_title'),
		description: text().notNull(),
		servings: integer().notNull(),
		prepMinutes: integer('prep_minutes').notNull(),
		cookMinutes: integer('cook_minutes'),
		difficulty: integer().notNull(),
		courseId: text('course_id')
			.notNull()
			.references(() => course.id, { onDelete: 'restrict' }),
		source: text(),
		notes: text(),
		photo: text(),
		// No `check` on these three: drizzle-kit would rebuild `recipe`, cascading over its lines, steps and photo.
		link: text(),
		author: text().notNull().default('Letizia'),
		/** Grows by one at every edit: a save that started from an older one is refused. */
		version: integer().notNull().default(1)
	},
	(t) => [
		check('recipe_servings_check', intIn(t.servings, '> 0')),
		check('recipe_prep_minutes_check', intIn(t.prepMinutes, '>= 0')),
		// typeof(NULL) is 'null': optional columns need an explicit `is null`.
		check(
			'recipe_cook_minutes_check',
			sql`${t.cookMinutes} is null or (${intIn(t.cookMinutes, '>= 0')})`
		),
		check('recipe_difficulty_check', intIn(t.difficulty, 'between 1 and 5'))
	]
);

export const recipeTool = sqliteTable(
	'recipe_tool',
	{
		recipeId: text('recipe_id')
			.notNull()
			.references(() => recipe.id, { onDelete: 'cascade' }),
		position: integer().notNull(),
		toolId: text('tool_id')
			.notNull()
			.references(() => tool.id, { onDelete: 'restrict' })
	},
	(t) => [
		primaryKey({ columns: [t.recipeId, t.position] }),
		uniqueIndex('recipe_tool_tool_unique').on(t.recipeId, t.toolId),
		check('recipe_tool_position_check', intIn(t.position, '>= 0'))
	]
);

export const recipeIngredient = sqliteTable(
	'recipe_ingredient',
	{
		recipeId: text('recipe_id')
			.notNull()
			.references(() => recipe.id, { onDelete: 'cascade' }),
		position: integer().notNull(),
		ingredientId: text('ingredient_id')
			.notNull()
			.references(() => ingredient.id, { onDelete: 'restrict' }),
		quantity: real(),
		unitId: text('unit_id').references(() => unit.id, { onDelete: 'restrict' }),
		note: text(),
		group: text('group_name')
	},
	(t) => [
		primaryKey({ columns: [t.recipeId, t.position] }),
		check('recipe_ingredient_position_check', intIn(t.position, '>= 0')),
		check(
			'recipe_ingredient_quantity_check',
			sql`${t.quantity} is null or (typeof(${t.quantity}) in ('integer', 'real') and ${t.quantity} > 0)`
		),
		check('recipe_ingredient_unit_check', sql`${t.unitId} is null or ${t.quantity} is not null`),
		check('recipe_ingredient_group_name_check', groupCheck(t.group))
	]
);

export const recipeStep = sqliteTable(
	'recipe_step',
	{
		recipeId: text('recipe_id')
			.notNull()
			.references(() => recipe.id, { onDelete: 'cascade' }),
		position: integer().notNull(),
		text: text().notNull(),
		group: text('group_name')
	},
	(t) => [
		primaryKey({ columns: [t.recipeId, t.position] }),
		check('recipe_step_position_check', intIn(t.position, '>= 0')),
		check('recipe_step_text_check', sql`length(trim(${t.text})) > 0`),
		check('recipe_step_group_name_check', groupCheck(t.group))
	]
);

// Photo bytes, apart from their owners so that queries of whole rows do not load them.
export const recipePhoto = sqliteTable('recipe_photo', {
	recipeId: text('recipe_id')
		.primaryKey()
		.references(() => recipe.id, { onDelete: 'cascade' }),
	/** Base64. */
	data: text().notNull()
});

export const ingredientPhoto = sqliteTable('ingredient_photo', {
	ingredientId: text('ingredient_id')
		.primaryKey()
		.references(() => ingredient.id, { onDelete: 'cascade' }),
	/** Base64. */
	data: text().notNull()
});

// Access. Not content: these tables are not in `contentTables`.

export const user = sqliteTable('user', {
	id: integer().primaryKey(),
	googleId: text('google_id').notNull().unique(),
	email: text().notNull(),
	name: text().notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	/** Null: not blocked. */
	blockedAt: integer('blocked_at', { mode: 'timestamp' }),
	// No `check`: drizzle-kit would rebuild `user`, and dropping the old table cascades to `session`.
	level: text({ enum: levels }).notNull().default('add'),
	/** Google's `given_name` at the last sign-in. Last: the invite registration inserts every column in order. */
	givenName: text('given_name')
});

/** Who did what, for the owner to look up in the database: the site never shows it. */
export const activity = sqliteTable('activity', {
	id: integer().primaryKey(),
	at: integer({ mode: 'timestamp' }).notNull(),
	action: text({
		enum: [
			'sign_in',
			'level',
			'block',
			'unblock',
			'add_recipe',
			'edit_recipe',
			'delete_recipe',
			'edit_ingredient',
			'delete_ingredient',
			'rename_entry',
			'delete_entry'
		]
	}).notNull(),
	userId: integer('user_id')
		.notNull()
		.references(() => user.id),
	targetUserId: integer('target_user_id').references(() => user.id),
	/**
	 * The new level, the id of the recipe or ingredient, or the list entry as `<source>/<id>`, plus `><id>` for the one
	 * that took its place: no foreign key, so the log outlives them.
	 */
	detail: text()
});

export const session = sqliteTable('session', {
	tokenHash: text('token_hash').primaryKey(),
	userId: integer('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
});

// A used or revoked invite is deleted.
export const invite = sqliteTable('invite', {
	id: integer().primaryKey(),
	tokenHash: text('token_hash').notNull().unique(),
	recipient: text().notNull(),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
});
