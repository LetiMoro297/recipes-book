import { checkAnswer } from './fields.ts';
import type { Field } from './fields.ts';
import { createdFields } from './created.ts';
import { addKinds, addScreenPath } from '../urls.ts';
import { fieldsOf, firstOpen, flowOf } from './flow.ts';
import type { Draft, FlowKind } from './flow.ts';
import { idFromName } from './id.ts';
import { groupedKey, listFieldOf } from './lists.ts';
import type { ListKey } from './lists.ts';
import { maxEntries, textLimitError } from './limits.ts';

/** The slot of a kind in the browser's storage, one per kind. */
export const draftKey = (kind: FlowKind) => `ricettario:aggiungi:${addKinds[kind]}`;
const version = 1;

const isString = (v: unknown) => typeof v === 'string';
/** Whether a value has the type of its field; numbers and options are left to `checkAnswer`. */
export const rightType = (f: Field, v: unknown) =>
	f.kind === 'integer' || f.kind === 'number'
		? typeof v === 'number'
		: f.kind === 'choices'
			? Array.isArray(v) && (f.options ? true : v.every(isString))
			: f.kind === 'choice' && f.options
				? !Array.isArray(v)
				: isString(v);

/**
 * The valid answers of an untrusted value: catalogue keys of the kind, of the right type, passing `checkAnswer`
 * (options of a source unknown here: the screens check them again). Blank values are dropped. A recipe also keeps
 * its groups answers, its list entries field by field (an empty entry and a unit without quantity dropped) and the
 * new ingredients whose id is the id of their name.
 */
export function sanitizeDraft(kind: FlowKind, value: unknown): Draft {
	const draft = validAnswers(fieldsOf(kind), value);
	if (kind !== 'recipe' || !isRecord(value)) return draft;
	for (const key of Object.values(groupedKey))
		if (typeof value[key] === 'boolean') draft[key] = value[key];
	for (const list of Object.keys(groupedKey) as ListKey[]) {
		const entries = Array.isArray(value[list])
			? value[list]
					.map((e) => {
						const entry = validAnswers(listFieldOf(list).fields!, e);
						if (entry.quantity === undefined) delete entry.unit;
						return entry;
					})
					.filter((e) => Object.keys(e).length)
					.slice(0, maxEntries)
			: [];
		if (entries.length) draft[list] = entries;
	}
	if (isRecord(value.new_ingredients)) {
		const kept = Object.entries(value.new_ingredients)
			.filter(
				([id, name]) => typeof name === 'string' && !textLimitError(name) && idFromName(name) === id
			)
			.slice(0, maxEntries);
		if (kept.length) draft.new_ingredients = Object.fromEntries(kept);
	}
	const answers = keptAnswers(draft, value.ingredient_drafts);
	if (answers.length) draft.ingredient_drafts = Object.fromEntries(answers);
	return draft;
}

/** The answers of the registered new ingredients, field by field (no name, no unknown key); damaged ones dropped. */
function keptAnswers(draft: Draft, value: unknown) {
	if (!isRecord(value)) return [];
	const registered = (draft.new_ingredients ?? {}) as Record<string, string>;
	return Object.entries(value)
		.filter(([id]) => Object.hasOwn(registered, id) && isRecord(value[id]))
		.map(([id, answers]) => [id, validAnswers(createdFields, answers)] as const)
		.filter(([, answers]) => Object.keys(answers).length);
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
	typeof v === 'object' && v !== null && !Array.isArray(v);

/** The valid non-list answers of `fields` in an untrusted value. */
function validAnswers(fields: Field[], value: unknown): Draft {
	const draft: Draft = {};
	if (!isRecord(value)) return draft;
	for (const f of fields) {
		if (f.kind === 'list' || !Object.hasOwn(value, f.key)) continue;
		const v = value[f.key];
		const blank = v === undefined || v === '' || (Array.isArray(v) && !v.length);
		const tooLong = typeof v === 'string' && textLimitError(v);
		if (!blank && !tooLong && rightType(f, v) && !checkAnswer(f, v)) draft[f.key] = v;
	}
	return draft;
}

/** The stored draft of a kind, sanitized; empty when missing, damaged or unreadable. Never throws. */
export function loadDraft(storage: Storage, kind: FlowKind): Draft {
	try {
		const stored = JSON.parse(storage.getItem(draftKey(kind)) ?? 'null');
		return stored?.v === version ? sanitizeDraft(kind, stored.draft) : {};
	} catch {
		return {};
	}
}

/** Stores a draft; a storage that throws (disabled, full) leaves it in memory only. */
export function saveDraft(storage: Storage, kind: FlowKind, draft: Draft) {
	try {
		storage.setItem(draftKey(kind), JSON.stringify({ v: version, draft }));
	} catch {
		// nothing persists; the wizard keeps working in memory
	}
}

export function discardDraft(storage: Storage, kind: FlowKind) {
	try {
		storage.removeItem(draftKey(kind));
	} catch {
		// nothing stored can be removed
	}
}

export const hasDraft = (storage: Storage, kind: FlowKind) =>
	Object.keys(loadDraft(storage, kind)).length > 0;

/** The screen to resume a stored draft at (the first not done), or `undefined` when there is none. */
export function resumePath(storage: Storage, kind: FlowKind) {
	const draft = loadDraft(storage, kind);
	if (!Object.keys(draft).length) return;
	return addScreenPath(kind, firstOpen(flowOf(kind, draft), draft).id);
}
