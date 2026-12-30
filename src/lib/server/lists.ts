import { and, asc, countDistinct, eq, exists, inArray, lt, sql } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { alias } from 'drizzle-orm/sqlite-core';
import type { AnySQLiteColumn, SQLiteTable } from 'drizzle-orm/sqlite-core';
import { idFromName } from '../add-content/id.ts';
import { textLimitError } from '../add-content/limits.ts';
import { cleanName, equalEntry } from '../add-content/new-entries.ts';
import type { EntrySource } from '../add-content/new-entries.ts';
import {
	equalEntryError,
	noIdError,
	noReplacementError,
	wrongReplacementError
} from '../labels.ts';
import { byName } from '../sort.ts';
import type { Db } from './db/index.ts';
import {
	activity,
	course,
	ingredient,
	ingredientCategory,
	recipe,
	recipeIngredient,
	recipeTool,
	tool,
	unit
} from './db/schema.ts';

/** `uses`: how many recipes use the entry, or ingredients for a category; of these, `deletedUses` are deleted. */
export type ListEntry = {
	id: string;
	name: string;
	plural: string | null;
	uses: number;
	deletedUses: number;
};
/** Why nothing was written; without a message, there is no such entry. */
export type Refusal = { status: 404 } | { status: 400; message: string };

type List = {
	table: SQLiteTable & Record<'id' | 'name', AnySQLiteColumn>;
	/** The table that refers to the entries, the key of its column that does, and the recipe or ingredient of a row. */
	users: SQLiteTable;
	key: string;
	column: AnySQLiteColumn;
	user: AnySQLiteColumn;
	/** Only of the lists the owner orders; the others are alphabetical. */
	position?: AnySQLiteColumn;
};

const lists: Record<EntrySource, List> = {
	courses: {
		table: course,
		users: recipe,
		key: 'courseId',
		column: recipe.courseId,
		user: recipe.id,
		position: course.position
	},
	categories: {
		table: ingredientCategory,
		users: ingredient,
		key: 'categoryId',
		column: ingredient.categoryId,
		user: ingredient.id,
		position: ingredientCategory.position
	},
	units: {
		table: unit,
		users: recipeIngredient,
		key: 'unitId',
		column: recipeIngredient.unitId,
		user: recipeIngredient.recipeId
	},
	tools: {
		table: tool,
		users: recipeTool,
		key: 'toolId',
		column: recipeTool.toolId,
		user: recipeTool.recipeId
	}
};

/** The entries of a list with their uses; the alphabetical ones still to sort. */
function entryRows(db: Db, source: EntrySource) {
	const { table, users, column, user, position } = lists[source];
	return db
		.select({
			id: sql<string>`${table.id}`.as('id'),
			name: sql<string>`${table.name}`.as('name'),
			plural: sql<string | null>`${source === 'units' ? unit.plural : null}`.as('plural'),
			uses: countDistinct(user).as('uses'),
			deletedUses: (source === 'categories'
				? sql<number>`coalesce(sum(${ingredient.deleted}), 0)`
				: sql<number>`0`
			).as('deleted_uses')
		})
		.from(table)
		.leftJoin(users, eq(column, table.id))
		.groupBy(table.id)
		.orderBy(...(position ? [asc(position)] : []), asc(table.id));
}

const inOrder = (source: EntrySource, entries: ListEntry[]) =>
	lists[source].position ? entries : entries.sort(byName);

/** The four lists, each in the order the wizard offers it. */
export async function readLists(db: Db): Promise<Record<EntrySource, ListEntry[]>> {
	const [courses, categories, units, tools] = await db.batch([
		entryRows(db, 'courses'),
		entryRows(db, 'categories'),
		entryRows(db, 'units'),
		entryRows(db, 'tools')
	]);
	return {
		courses,
		categories,
		units: inOrder('units', units),
		tools: inOrder('tools', tools)
	};
}

/** An entry and the others of its list, or `undefined`. */
export async function readEntry(db: Db, source: EntrySource, id: string) {
	const list = inOrder(source, await entryRows(db, source));
	const entry = list.find((e) => e.id === id);
	return entry && { entry, others: list.filter((e) => e !== entry) };
}

/** The log entry as the lock, so always the first statement: without the list entry its user is null, which undoes the batch. */
function lock(
	db: Db,
	userId: number,
	action: 'rename_entry' | 'delete_entry',
	source: EntrySource,
	id: string,
	to = ''
) {
	const { table } = lists[source];
	return db.insert(activity).values({
		at: new Date(),
		action,
		userId: sql`(select ${userId} from ${table} where ${table.id} = ${id})`,
		detail: `${source}/${id}${to && `>${to}`}`
	});
}

/** Gives an entry a name and, for a unit, a plural (blank for none), and logs it unless nothing changes. */
export async function renameEntry(
	db: Db,
	userId: number,
	source: EntrySource,
	id: string,
	typed: { name: string; plural: string }
): Promise<Refusal | undefined> {
	const { table } = lists[source];
	const name = cleanName(source, typed.name);
	const plural = source === 'units' ? cleanName(source, typed.plural) : '';
	const read = async (): Promise<{ refusal?: Refusal; entry?: ListEntry }> => {
		const found = await readEntry(db, source, id);
		if (!found) return { refusal: { status: 404 } };
		const equal = equalEntry(found.others, id, plural ? [name, plural] : [name]);
		const message =
			(idFromName(name) ? undefined : noIdError) ??
			textLimitError(name) ??
			textLimitError(plural) ??
			(equal && equalEntryError(equal.name));
		return message ? { refusal: { status: 400, message } } : { entry: found.entry };
	};
	const { refusal, entry } = await read();
	if (refusal) return refusal;
	if (entry!.name === name && (entry!.plural ?? '') === plural) return;
	try {
		await db.batch([
			lock(db, userId, 'rename_entry', source, id),
			db
				.update(table)
				.set({ name, ...(source === 'units' && { plural: plural || null }) })
				.where(eq(table.id, id))
		]);
	} catch (e) {
		// Deleted, or its name taken, in the meantime.
		const now = await read();
		if (now.refusal) return now.refusal;
		throw e;
	}
}

/**
 * Deletes an entry and logs it, all or nothing. With `to`, that entry of the same list takes its place in every recipe
 * or ingredient; a used entry needs it.
 */
export async function deleteEntry(
	db: Db,
	userId: number,
	source: EntrySource,
	id: string,
	to: string
): Promise<Refusal | undefined> {
	const { table, users, key, column } = lists[source];
	const read = async (): Promise<Refusal | undefined> => {
		const found = await readEntry(db, source, id);
		if (!found) return { status: 404 };
		if (to)
			return found.others.some((e) => e.id === to)
				? undefined
				: { status: 400, message: wrongReplacementError };
		return found.entry.uses ? { status: 400, message: noReplacementError } : undefined;
	};
	const refusal = await read();
	if (refusal) return refusal;

	const statements: [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]] = [
		lock(db, userId, 'delete_entry', source, id, to)
	];
	if (to && source === 'tools') {
		// A recipe has a tool once: of the two, the first stays.
		const earlier = alias(recipeTool, 'earlier');
		const both = [id, to];
		statements.push(
			db.delete(recipeTool).where(
				and(
					inArray(recipeTool.toolId, both),
					exists(
						db
							.select({ one: sql`1` })
							.from(earlier)
							.where(
								and(
									eq(earlier.recipeId, recipeTool.recipeId),
									inArray(earlier.toolId, both),
									lt(earlier.position, recipeTool.position)
								)
							)
					)
				)
			)
		);
	}
	if (to)
		statements.push(
			db
				.update(users)
				.set({ [key]: to })
				.where(eq(column, id))
		);
	// Without `to`, a use that appeared in the meantime makes this fail.
	statements.push(db.delete(table).where(eq(table.id, id)));
	try {
		await db.batch(statements);
	} catch (e) {
		const now = await read();
		if (now) return now;
		throw e;
	}
}

/** Whether the owner orders this list. */
export const isOrdered = (source: EntrySource) => !!lists[source].position;

/** Moves an entry of an ordered list by one place, if it has one to go to; `false` when there is no such entry. */
export async function moveEntry(db: Db, source: EntrySource, id: string, by: -1 | 1) {
	const { table, position } = lists[source];
	const list = await db
		.select({ id: sql<string>`${table.id}`, position: sql<number>`${position}` })
		.from(table)
		.orderBy(asc(position!), asc(table.id));
	const from = list.findIndex((e) => e.id === id);
	if (from < 0) return false;
	const to = from + by;
	if (!list[to]) return true;
	[list[from], list[to]] = [list[to], list[from]];
	// The index of every entry: swapping two stored positions would do nothing when they are equal.
	const updates: BatchItem<'sqlite'>[] = list.flatMap((e, i) =>
		e.position === i ? [] : [db.update(table).set({ position: i }).where(eq(table.id, e.id))]
	);
	// Never empty: the new order is not the stored one.
	await db.batch(updates as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]]);
	return true;
}
