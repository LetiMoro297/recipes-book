import { choicesOf } from '../../add-content/choices.ts';
import type { Choices } from '../../add-content/choices.ts';
import type { IngredientDraft } from '../../add-content/draft.ts';
import { rightType } from '../../add-content/draft-store.ts';
import { checkAnswer, ingredientFields } from '../../add-content/fields.ts';
import type { PageError } from '../../add-content/page-error.ts';
import { formatErrors } from '../content/errors.ts';
import type { CheckResult } from './check.ts';
import type { SaveResult } from './save.ts';

/**
 * The ingredient draft of an untrusted form value (JSON text): only the catalogue's keys, each of the right type
 * and passing `checkAnswer` with the options of the database. Never throws.
 */
export function parseIngredientDraft(
	text: unknown,
	choices: Choices
): { ok: true; draft: IngredientDraft } | { ok: false; errors: PageError[] } {
	let value: unknown;
	try {
		value = JSON.parse(typeof text === 'string' ? text : '');
	} catch {
		value = undefined;
	}
	if (typeof value !== 'object' || value === null || Array.isArray(value))
		return { ok: false, errors: [{ message: 'La bozza inviata non è valida.' }] };
	const draft: Record<string, unknown> = {};
	const errors: PageError[] = [];
	for (const f of ingredientFields) {
		const v = Object.hasOwn(value, f.key) ? (value as Record<string, unknown>)[f.key] : undefined;
		const blank = v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
		const message = blank
			? checkAnswer(f, undefined)
			: rightType(f, v)
				? checkAnswer(f, v, choicesOf(f, choices))
				: 'Questa risposta non è del tipo giusto.';
		if (message) errors.push({ field: f.key, message });
		else if (!blank) draft[f.key] = v;
	}
	return errors.length ? { ok: false, errors } : { ok: true, draft };
}

/** The errors of a refused check or save, as the page shows them; the import's errors as `formatErrors` prints them. */
export function pageErrors(
	result: Extract<CheckResult, { ok: false }> | Extract<SaveResult, { ok: false }>
): PageError[] {
	if ('contentErrors' in result)
		return [
			...result.errors.map(({ field, message }) => ({ field, message })),
			...(result.contentErrors.length ? [{ message: formatErrors(result.contentErrors) }] : [])
		];
	return [
		{ message: result.message },
		...(result.errors?.length ? [{ message: formatErrors(result.errors) }] : [])
	];
}
