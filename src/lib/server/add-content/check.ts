import { join } from 'node:path';
import { stringify } from 'yaml';
import { draftId, pendingIngredients } from '../../add-content/draft.ts';
import type { IngredientDraft, RecipeDraft } from '../../add-content/draft.ts';
import type { ContentError } from '../content/errors.ts';
import type { Source } from '../content/types.ts';
import { validate } from '../content/validate.ts';
import type { Existing } from './existing.ts';
import { ingredientToYaml, recipeToYaml } from './serialize.ts';

export type Addition = { recipe?: RecipeDraft; ingredients: IngredientDraft[] };
export type Target = { kind: 'recipe' | 'ingredient'; id: string };
/** A file `save` writes: `path` is `<contentPath>/recipes|ingredients/<id>.yaml`. */
export type NewFile = Target & { path: string; text: string };
/** An error on a new file: `field` is the top-level YAML key of its line (none for the core's own errors). */
export type CheckError = { target: Target; field?: string; line?: number; message: string };
export type CheckResult =
	| { ok: true; files: NewFile[]; pending: { id: string; name: string }[] }
	| { ok: false; errors: CheckError[]; contentErrors: ContentError[] };

/** The top-level key of the YAML line `line` (1-based), or of the closest one above it. */
function fieldAt(text: string, line?: number) {
	if (!line) return;
	const lines = text.split('\n');
	for (let i = line - 1; i >= 0; i--) {
		const key = /^([a-z_]+):/.exec(lines[i])?.[1];
		if (key) return key;
	}
}

/**
 * Checks an addition with the import's own rules, on the existing content plus the drafts' file texts.
 * A pending new ingredient gets a placeholder file whose errors are dropped. Writes nothing.
 */
export function checkAddition(addition: Addition, existing: Existing): CheckResult {
	const { contentPath, snapshot } = existing;
	const errors: CheckError[] = [];
	const files: NewFile[] = [];
	const sources = { recipes: [] as Source[], ingredients: [] as Source[] };
	const drafts = [
		...addition.ingredients.map((d) => ({
			kind: 'ingredient' as const,
			d,
			text: ingredientToYaml(d)
		})),
		...(addition.recipe
			? [{ kind: 'recipe' as const, d: addition.recipe, text: recipeToYaml(addition.recipe) }]
			: [])
	];
	for (const { kind, d, text } of drafts) {
		const id = draftId(d);
		const folder = `${kind}s` as const;
		const target = { kind, id };
		const field = kind === 'recipe' ? 'title' : 'name';
		const path = join(contentPath, folder, `${id}.yaml`);
		if (!id) {
			errors.push({
				target,
				field,
				message: 'Il nome non dà un id: usa almeno una lettera o una cifra.'
			});
		} else if (snapshot[folder].some((s) => s.id === id)) {
			errors.push({ target, field, message: `L'id "${id}" esiste già: scegli un altro nome.` });
		} else if (sources[folder].some((s) => s.id === id)) {
			errors.push({
				target,
				field,
				message: `L'id "${id}" è già di un'altra bozza di questa aggiunta.`
			});
		} else {
			sources[folder].push({ id, path, text });
			files.push({ ...target, path, text });
		}
	}

	const pending = addition.recipe
		? pendingIngredients(
				addition.recipe,
				snapshot.ingredients.map((s) => s.id),
				addition.ingredients
			)
		: [];
	const placeholders = new Set<string>();
	for (const { id, name } of pending) {
		const path = join(contentPath, 'ingredients', `${id}.yaml`);
		placeholders.add(path);
		sources.ingredients.push({ id, path, text: stringify({ name }) });
	}

	const noPhotos = (dir: string) => ({ dir, recipes: [], ingredients: [] });
	const checked = validate({
		...snapshot,
		recipes: [...snapshot.recipes, ...sources.recipes],
		ingredients: [...snapshot.ingredients, ...sources.ingredients],
		photos: noPhotos(snapshot.photos.dir),
		inbox: noPhotos(snapshot.inbox.dir)
	});
	const contentErrors = [...existing.errors];
	for (const e of checked.errors) {
		const file = files.find((f) => f.path === e.path);
		if (file) {
			const { kind, id, text } = file;
			errors.push({
				target: { kind, id },
				field: fieldAt(text, e.line),
				line: e.line,
				message: e.message
			});
		} else if (!placeholders.has(e.path)) contentErrors.push(e);
	}
	if (errors.length || contentErrors.length) return { ok: false, errors, contentErrors };
	return { ok: true, files, pending };
}
