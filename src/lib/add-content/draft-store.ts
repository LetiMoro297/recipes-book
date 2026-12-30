import { checkAnswer } from './fields.ts';
import type { Field } from './fields.ts';
import { createdFields } from './created.ts';
import { addKinds, addScreenPath } from '../urls.ts';
import { fieldsOf, firstOpen, flowOf } from './flow.ts';
import type { Draft, FlowKind } from './flow.ts';
import { isRecord } from '../is-record.ts';
import { idFromName } from './id.ts';
import { groupedKey, listFieldOf } from './lists.ts';
import type { ListKey } from './lists.ts';
import { maxEntries, textLimitError } from './limits.ts';
import { readNewEntries } from './new-entries.ts';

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
 * (options of a source unknown here: the screens check them again). Blank values are dropped. The well formed new
 * list entries are kept. A recipe also keeps
 * its groups answers, its list entries field by field (an empty entry and a unit without quantity dropped) and the
 * new ingredients whose id is the id of their name.
 */
export function sanitizeDraft(kind: FlowKind, value: unknown): Draft {
	const draft = validAnswers(fieldsOf(kind), value);
	if (!isRecord(value)) return draft;
	const { entries: added } = readNewEntries(value.new_entries);
	if (Object.keys(added).length) draft.new_entries = added;
	if (kind !== 'recipe') return draft;
	for (const key of Object.values(groupedKey))
		if (typeof value[key] === 'boolean') draft[key] = value[key];
	for (const list of Object.keys(groupedKey) as ListKey[]) {
		const entries = Array.isArray(value[list])
			? value[list]
					.map((e) => {
						const entry = validAnswers(listFieldOf(list).fields!, e);
						if (entry.quantity === undefined) delete entry.unit;
						// Not a field: it says why the line's new ingredient is registered (`lists.ts`).
						if (isRecord(e) && e.anew === true && entry.ingredient !== undefined) entry.anew = true;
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

/** Stores a draft in a slot; a storage that throws (disabled, full) leaves it in memory only. */
export function saveSlot(
	storage: Storage,
	slot: string,
	content: { draft: Draft; version?: number }
) {
	try {
		storage.setItem(slot, JSON.stringify({ v: version, ...content }));
	} catch {
		// nothing persists; the wizard keeps working in memory
	}
}

export function discardSlot(storage: Storage, slot: string) {
	try {
		storage.removeItem(slot);
	} catch {
		// nothing stored can be removed
	}
}
export const discardDraft = (storage: Storage, kind: FlowKind) =>
	discardSlot(storage, draftKey(kind));

/** The slot of the unsaved changes of an item, one per item. */
export const editKey = (kind: FlowKind, id: string) =>
	`ricettario:modifica:${addKinds[kind]}:${id}`;
export const discardEdit = (storage: Storage, kind: FlowKind, id: string) =>
	discardSlot(storage, editKey(kind, id));

/**
 * The unsaved changes of an item, sanitized, with the version of the item they started from; `undefined` when
 * missing, damaged or unreadable. Never throws.
 */
export function loadEdit(storage: Storage, kind: FlowKind, id: string) {
	try {
		const stored = JSON.parse(storage.getItem(editKey(kind, id)) ?? 'null');
		if (stored?.v !== version || !Number.isSafeInteger(stored.version) || stored.version < 1)
			return;
		const draft = sanitizeDraft(kind, stored.draft);
		// An edit cannot empty the required answers: nothing valid is a damaged draft.
		return Object.keys(draft).length ? { draft, version: stored.version as number } : undefined;
	} catch {
		return;
	}
}

/** Answers that are sets: the order they were chosen in does not matter. */
const sets = ['months', 'allergens'];

/** A value with its keys in order and without the blank ones: a missing answer and an empty one are the same. */
const canonical = (value: unknown): unknown =>
	Array.isArray(value)
		? value.map(canonical)
		: isRecord(value)
			? Object.keys(value)
					.sort()
					.map((k) => {
						const v = value[k];
						return [k, canonical(sets.includes(k) && Array.isArray(v) ? v.toSorted() : v)] as const;
					})
					.filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length))
			: value;

/** Whether two drafts have the same answers, whatever the order of their keys. */
export const sameDraft = (a: Draft, b: Draft) =>
	JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

export const hasDraft = (storage: Storage, kind: FlowKind) =>
	Object.keys(loadDraft(storage, kind)).length > 0;

/** The screen to resume a stored draft at (the first not done), or `undefined` when there is none. */
export function resumePath(storage: Storage, kind: FlowKind) {
	const draft = loadDraft(storage, kind);
	if (!Object.keys(draft).length) return;
	return addScreenPath(kind, firstOpen(flowOf(kind, draft), draft).id);
}
