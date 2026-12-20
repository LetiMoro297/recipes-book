import { isMap } from 'yaml';
import { basename, extname, join, parse as parsePath } from 'node:path';
import { allergens, costs, countryCodes, diets } from '../../content-codes.ts';
import type { CountryCode } from '../../content-codes.ts';
import { indexKey, indexLetter } from '../../index-key.ts';
import type { ContentError } from './errors.ts';
import { bad, fields, int, items, oneOf, parse, positive, ref, text, unique } from './reader.ts';
import type { Ctx, Field } from './reader.ts';
import { listFiles } from './types.ts';
import type {
	Content,
	Entry,
	Ingredient,
	ListName,
	PhotoFile,
	Recipe,
	Snapshot,
	Source
} from './types.ts';

export const idRule = 'use only lowercase letters a-z, digits and hyphens';
export const isId = (id: string) => /^[a-z0-9-]+$/.test(id);

const photoExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

/** Ids a reference may use; undefined when the list is broken (then it is not checked). */
type Refs = Partial<Record<ListName, Set<string>>> & { ingredients: Set<string> };

function list(kind: ListName, src: Source, errors: ContentError[]) {
	const before = errors.length;
	const p = parse(src.path, src.text, errors);
	if (!p) return;
	const { ctx, root } = p;
	const out: Entry[] = [];
	const ids = new Map<string, number>();
	const names = new Map<string, { name: string; line: number }>();
	for (const e of items(ctx, root) ?? []) {
		// Only units have a `plural`.
		const spec: Record<string, boolean> = { id: true, name: true };
		if (kind === 'units') spec.plural = false;
		const m = fields(ctx, e, spec);
		const id = text(ctx, m?.id);
		const name = text(ctx, m?.name);
		const plural = text(ctx, m?.plural);
		if (m?.id && id !== undefined) {
			if (!isId(id)) bad(ctx, m.id, `'${id}' is not a valid id: ${idRule}`);
			else if (ids.has(id)) bad(ctx, m.id, `repeats the id of the entry on line ${ids.get(id)}`);
			else ids.set(id, m.id.line);
		}
		if (m?.name && name !== undefined) {
			const first = names.get(name.toLowerCase());
			if (first) {
				bad(ctx, m.name, `repeats the name '${first.name}' of the entry on line ${first.line}`);
			} else names.set(name.toLowerCase(), { name, line: m.name.line });
		}
		if (id !== undefined && name !== undefined) out.push({ id, name, ...(plural && { plural }) });
	}
	return errors.length === before ? out : undefined;
}

function country(ctx: Ctx, f: Field) {
	const v = text(ctx, f);
	if (v === undefined) return;
	const set: readonly string[] = countryCodes;
	if (set.includes(v)) return v as CountryCode;
	if (v === 'UK') return bad(ctx, f, "is not a country code: the United Kingdom is 'GB'");
	if (v !== v.toUpperCase() && set.includes(v.toUpperCase())) {
		return bad(ctx, f, `must be written in capital letters: '${v.toUpperCase()}'`);
	}
	return bad(
		ctx,
		f,
		`'${v}' is not an ISO 3166-1 alpha-2 country code (two capital letters, e.g. IT)`
	);
}

function ingredient(src: Source, refs: Refs, errors: ContentError[]) {
	const before = errors.length;
	const p = parse(src.path, src.text, errors);
	if (!p) return {};
	const { ctx, root } = p;
	const m = fields(ctx, root, {
		name: true,
		category: true,
		cost: true,
		diet: true,
		description: false,
		months: false,
		origin: false,
		allergens: false
	});
	if (!m) return {};
	const name = text(ctx, m.name);
	const value = {
		id: src.id,
		name,
		categoryId: ref(ctx, m.category, refs.categories, 'ingredient-categories.yaml'),
		cost: oneOf(ctx, m.cost, costs),
		diet: oneOf(ctx, m.diet, diets),
		description: text(ctx, m.description),
		months: unique(ctx, items(ctx, m.months), (c, f) => int(c, f, 1, 12)),
		origin: unique(ctx, items(ctx, m.origin), country),
		allergens: unique(ctx, items(ctx, m.allergens), (c, f) => oneOf(c, f, allergens))
	};
	return {
		// A valid name is compared even when the file has other errors; an invalid one is not.
		name: name === undefined ? undefined : { name, line: m.name?.line ?? 1 },
		// Every required value is defined when no error was reported (`fields` reports the missing ones).
		value: errors.length === before ? (value as Ingredient) : undefined
	};
}

function recipe(src: Source, refs: Refs, errors: ContentError[]) {
	const before = errors.length;
	const p = parse(src.path, src.text, errors);
	if (!p) return;
	const { ctx, root } = p;
	const m = fields(ctx, root, {
		title: true,
		index_title: false,
		description: true,
		servings: true,
		prep_minutes: true,
		cook_minutes: false,
		difficulty: true,
		course: true,
		source: false,
		notes: false,
		tools: false,
		ingredients: true,
		steps: true
	});
	if (!m) return;
	const lineEntries = items(ctx, m.ingredients) ?? [];
	const lineFields = lineEntries.map((entry) =>
		fields(ctx, entry, { ingredient: true, quantity: false, unit: false, note: false, group: false })
	);
	const lines = lineFields.map((l) => {
		if (l?.unit && !l.quantity)
			bad(ctx, l.unit, 'needs a quantity: add `quantity` or remove the unit');
		return {
			ingredientId: ref(ctx, l?.ingredient, refs.ingredients, 'a file in content/ingredients/'),
			quantity: positive(ctx, l?.quantity),
			unitId: ref(ctx, l?.unit, refs.units, 'units.yaml'),
			note: text(ctx, l?.note),
			group: text(ctx, l?.group)
		};
	});
	if (lineFields.some((l) => l?.group)) {
		for (const [i, l] of lineFields.entries()) {
			if (l && !l.group)
				bad(ctx, lineEntries[i], 'needs a group: when one ingredient line has a group, every line needs one');
		}
	}
	// A mapping with `group` or `text` is a grouped step; any other entry must be a plain text.
	const stepEntries = items(ctx, m.steps) ?? [];
	const grouped = (f: Field) => isMap(f.node) && (f.node.has('group') || f.node.has('text'));
	const steps = stepEntries.map((f) => {
		if (!grouped(f)) return { text: text(ctx, f) };
		const s = fields(ctx, f, { group: true, text: true });
		return { text: text(ctx, s?.text), group: text(ctx, s?.group) };
	});
	if (stepEntries.some(grouped)) {
		for (const f of stepEntries.filter((f) => !grouped(f))) {
			bad(ctx, f, 'needs a group: when one step has a group, every step is written with group and text');
		}
	}
	const title = text(ctx, m.title);
	const indexTitle = text(ctx, m.index_title);
	// Checked once the texts are valid; a wrong index title gives one error only.
	if (m.title && title !== undefined && (!m.index_title || indexTitle !== undefined)) {
		if (m.index_title && indexTitle !== undefined && !title.includes(indexTitle)) {
			bad(
				ctx,
				m.index_title,
				`'${indexTitle}' is not a part of the title '${title}': copy it from the title (same case and accents)`
			);
		} else if (indexLetter(indexKey(title, indexTitle)) === undefined) {
			bad(
				ctx,
				m.index_title ?? m.title,
				"must start with a letter A-Z (accented letters count): write numbers in words, e.g. 'Quattro formaggi'"
			);
		}
	}
	const value = {
		id: src.id,
		title,
		indexTitle,
		description: text(ctx, m.description),
		servings: int(ctx, m.servings, 1),
		prepMinutes: int(ctx, m.prep_minutes, 0),
		cookMinutes: int(ctx, m.cook_minutes, 0),
		difficulty: int(ctx, m.difficulty, 1, 5),
		courseId: ref(ctx, m.course, refs.courses, 'courses.yaml'),
		source: text(ctx, m.source),
		notes: text(ctx, m.notes),
		tools: unique(ctx, items(ctx, m.tools), (c, f) => ref(c, f, refs.tools, 'tools.yaml')),
		lines,
		steps
	};
	return errors.length === before ? (value as Recipe) : undefined;
}

/** Matches the photos of one kind with the ids; returns id → path of the photo file. */
function photos(dir: string, kind: 'recipes' | 'ingredients', files: string[], ids: Set<string>) {
	const errors: ContentError[] = [];
	const found = new Map<string, string[]>();
	for (const name of files) {
		const path = join(dir, kind, name);
		if (!photoExtensions.includes(extname(name).toLowerCase())) {
			errors.push({
				path,
				message: `unsupported photo extension: use ${photoExtensions.join(', ')}`
			});
			continue;
		}
		const id = parsePath(name).name;
		if (ids.has(id)) found.set(id, [...(found.get(id) ?? []), name]);
		else
			errors.push({
				path,
				message: `no ${kind.slice(0, -1)} has the id '${id}': name the photo after the id`
			});
	}
	for (const [id, names] of found) {
		if (names.length > 1) {
			errors.push({
				path: join(dir, kind, names[1]),
				message: `two photos for '${id}': ${names.join(' and ')}`
			});
		}
	}
	return { errors, found: new Map([...found].map(([id, names]) => [id, join(dir, kind, names[0])])) };
}

/**
 * Checks every file, photo and cross-file rule. `content` is present only without errors; `photoFiles` are the
 * photos that passed the photo checks, to be shrunk by the import into `<id>.webp`. A photo's name in `content`
 * is `<id>.webp`, the name the import gives it.
 */
export function validate(s: Snapshot) {
	const errors: ContentError[] = [];
	const lists: Partial<Record<ListName, Entry[]>> = {};
	const refs: Refs = { ingredients: new Set(s.ingredients.map((i) => i.id)) };
	for (const name of Object.keys(listFiles) as ListName[]) {
		const src = s.lists[name];
		const entries = src && list(name, src, errors);
		if (entries) {
			lists[name] = entries;
			refs[name] = new Set(entries.map((e) => e.id));
		}
	}

	const ingredients: Ingredient[] = [];
	const names = new Map<string, string>();
	for (const src of s.ingredients) {
		const { name, value } = ingredient(src, refs, errors);
		if (name) {
			const key = name.name.toLowerCase();
			const first = names.get(key);
			if (first) {
				errors.push({
					path: src.path,
					line: name.line,
					message: `name repeats the name of ${first}`
				});
			} else names.set(key, src.path);
		}
		if (value) ingredients.push(value);
	}
	const recipes = s.recipes.flatMap((src) => recipe(src, refs, errors) ?? []);

	const photoFiles: PhotoFile[] = [];
	const withPhoto = { recipes: new Set<string>(), ingredients: new Set<string>() };
	const ids = { recipes: new Set(s.recipes.map((r) => r.id)), ingredients: refs.ingredients };
	for (const kind of ['recipes', 'ingredients'] as const) {
		const tracked = photos(s.photos.dir, kind, s.photos[kind], ids[kind]);
		const inbox = photos(s.inbox.dir, kind, s.inbox[kind], ids[kind]);
		errors.push(...tracked.errors, ...inbox.errors);
		for (const [id, path] of inbox.found) {
			const other = tracked.found.get(id);
			if (other && basename(other) !== `${id}.webp`) {
				errors.push({ path, message: `two photos for '${id}': ${path} and ${other}` });
			}
			photoFiles.push({ path, target: join(s.photos.dir, kind, `${id}.webp`), inbox: true });
		}
		// A tracked photo that an inbox photo replaces is not shrunk: both would be written to the same file.
		for (const [id, path] of tracked.found) {
			if (!inbox.found.has(id)) {
				photoFiles.push({ path, target: join(s.photos.dir, kind, `${id}.webp`), inbox: false });
			}
		}
		withPhoto[kind] = new Set([...tracked.found.keys(), ...inbox.found.keys()]);
	}
	for (const r of recipes) r.photo = withPhoto.recipes.has(r.id) ? `${r.id}.webp` : undefined;
	for (const i of ingredients) i.photo = withPhoto.ingredients.has(i.id) ? `${i.id}.webp` : undefined;

	const { categories, courses, tools, units } = lists;
	if (errors.length || !categories || !courses || !tools || !units) return { errors, photoFiles };
	return {
		errors,
		photoFiles,
		content: { categories, courses, tools, units, ingredients, recipes } as Content
	};
}
