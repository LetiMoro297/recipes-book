import { checkAnswer } from './fields.ts';
import type { Field } from './fields.ts';
import { addKinds, addScreenPath } from '../urls.ts';
import { fieldsOf, firstOpen, flowOf } from './flow.ts';
import type { Draft, FlowKind } from './flow.ts';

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
				? true
				: isString(v);

/**
 * The valid answers of an untrusted value: catalogue keys of the kind, of the right type, passing `checkAnswer`
 * (options of a source unknown here: the screens check them again). Blank values are dropped.
 */
export function sanitizeDraft(kind: FlowKind, value: unknown): Draft {
	const draft: Draft = {};
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return draft;
	for (const f of fieldsOf(kind)) {
		if (f.kind === 'list' || !Object.hasOwn(value, f.key)) continue;
		const v = (value as Record<string, unknown>)[f.key];
		const blank = v === undefined || v === '' || (Array.isArray(v) && !v.length);
		if (!blank && rightType(f, v) && !checkAnswer(f, v)) draft[f.key] = v;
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
		// simplification: nothing persists; the wizard keeps working in memory.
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
