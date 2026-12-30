import { isRecord } from '../is-record.ts';
import { noIdError } from '../labels.ts';
import { byName } from '../sort.ts';
import type { Choices } from './choices.ts';
import { idFromName } from './id.ts';
import { maxEntries, textLimitError } from './limits.ts';

/** The lists an entry can be added to from the wizard. */
export const entrySources = ['courses', 'categories', 'units', 'tools'] as const;
export type EntrySource = (typeof entrySources)[number];
export type NewEntry = { name: string; plural?: string };
/** The entries a draft adds (`new_entries`): per list, id → entry. */
export type NewEntries = Partial<Record<EntrySource, Record<string, NewEntry>>>;

/** The value of "Altro…" in a `<select>`: never an id. */
export const otherValue = '+';

export const isEntrySource = (source: unknown): source is EntrySource =>
	(entrySources as readonly unknown[]).includes(source);

/** Single spaces, none at the ends; a unit all lower case, the others with the first letter upper case. */
export function cleanName(source: EntrySource, name: string) {
	const text = name.trim().replace(/\s+/g, ' ');
	return source === 'units' ? text.toLowerCase() : text.slice(0, 1).toUpperCase() + text.slice(1);
}

/** Two names with the same key are the same entry: case, spaces and accents do not count. */
export const matchKey = (name: string) =>
	name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s/g, '');

/**
 * The entry a typed name means among `choices`: the one with an equal name, else (units) with an equal plural; else a
 * new one, with its cleaned `name` and a free id. A name that gives no id is an error.
 */
export function resolveEntry(
	source: EntrySource,
	text: string,
	choices: Choices
): { id: string; name?: string; error?: undefined } | { error: string } {
	const name = cleanName(source, text);
	const key = matchKey(name);
	const list: Choices['units'] = choices[source];
	const equal =
		list.find((e) => matchKey(e.name) === key) ??
		(source === 'units'
			? list.find((e) => e.plural !== undefined && matchKey(e.plural) === key)
			: undefined);
	if (equal) return { id: equal.id };
	const base = idFromName(name);
	if (!base) return { error: noIdError };
	const taken = new Set(list.map((e) => e.id));
	let id = base;
	for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
	return { id, name };
}

/** The entry of `list`, other than `id`, with a name or plural equal to one of `names`. */
export function equalEntry<T extends { id: string; name: string; plural?: string | null }>(
	list: T[],
	id: string,
	names: string[]
) {
	const keys = new Set(names.map(matchKey));
	return list.find(
		(e) => e.id !== id && [e.name, e.plural].some((n) => !!n && keys.has(matchKey(n)))
	);
}

/**
 * What a confirmed name leads to: the entry chosen, with `entry` when it is a new one, and for a new unit its plural
 * still to ask. `undefined` for a name that gives no id.
 */
export function confirmName(source: EntrySource, text: string, choices: Choices) {
	const found = resolveEntry(source, text, choices);
	if (found.error !== undefined) return;
	const entry: NewEntry | undefined = found.name === undefined ? undefined : { name: found.name };
	return { id: found.id, entry, askPlural: source === 'units' && !!entry };
}

/** A new unit with the typed plural, or without when skipped. */
export function unitEntry(name: string, plural: string): NewEntry {
	const cleaned = cleanName('units', plural);
	return { name, ...(cleaned && { plural: cleaned }) };
}

/** The picks of a list after an entry is confirmed: added last, once. */
export const withPicked = (picks: string[], id: string) =>
	picks.includes(id) ? picks : [...picks, id];

const entriesIn = (draft: object) => (draft as { new_entries?: NewEntries }).new_entries;

/** A draft with more new entries in one of its lists. */
export function addEntries<T extends object>(
	draft: T,
	source: EntrySource,
	added: Record<string, NewEntry>
): T {
	if (!Object.keys(added).length) return draft;
	const entries = entriesIn(draft);
	return { ...draft, new_entries: { ...entries, [source]: { ...entries?.[source], ...added } } };
}

/**
 * `choices` with the draft's new entries: courses and categories at the end, units and tools in name order. A new
 * entry takes the place of a stored one with its id: the draft's answers mean the new one, which the save renames.
 */
export function withNewEntries(choices: Choices, draft: object): Choices {
	const entries = entriesIn(draft);
	if (!entries) return choices;
	const result = { ...choices };
	for (const source of entrySources) {
		const added = Object.entries(entries[source] ?? {}).map(([id, e]) => ({ id, ...e }));
		if (!added.length) continue;
		const ids = new Set(added.map((e) => e.id));
		const all = [...choices[source].filter((e) => !ids.has(e.id)), ...added];
		result[source] = source === 'units' || source === 'tools' ? all.sort(byName) : all;
	}
	return result;
}

function entryOf(source: EntrySource, value: unknown): NewEntry | undefined {
	if (!isRecord(value) || typeof value.name !== 'string') return;
	const name = cleanName(source, value.name);
	if (!idFromName(name) || textLimitError(name)) return;
	const { plural } = value;
	if (source !== 'units' || plural === undefined) return { name };
	if (typeof plural !== 'string' || textLimitError(plural)) return;
	const cleaned = cleanName(source, plural);
	return cleaned ? { name, plural: cleaned } : { name };
}

/** The well formed entries of an untrusted `new_entries`, cleaned; `ok` is false when something was dropped. */
export function readNewEntries(value: unknown): { entries: NewEntries; ok: boolean } {
	const entries: NewEntries = {};
	if (value === undefined || value === null) return { entries, ok: true };
	if (!isRecord(value)) return { entries, ok: false };
	let ok = true;
	for (const source of entrySources) {
		const list = value[source];
		if (list === undefined) continue;
		if (!isRecord(list) || Object.keys(list).length > maxEntries) {
			ok = false;
			continue;
		}
		const kept: [string, NewEntry][] = [];
		for (const [id, raw] of Object.entries(list)) {
			const entry = id && idFromName(id) === id ? entryOf(source, raw) : undefined;
			if (entry) kept.push([id, entry]);
			else ok = false;
		}
		if (kept.length) entries[source] = Object.fromEntries(kept);
	}
	return { entries, ok };
}

/** The ids of each list that the answers of a draft use. */
function usedIds(draft: Record<string, unknown>): Record<EntrySource, unknown[]> {
	const lines = Array.isArray(draft.ingredients) ? draft.ingredients : [];
	const created = isRecord(draft.ingredient_drafts) ? Object.values(draft.ingredient_drafts) : [];
	return {
		courses: [draft.course],
		categories: [draft, ...created].map((d) => (d as { category?: unknown }).category),
		units: lines.map((l) => (l as { unit?: unknown }).unit),
		tools: Array.isArray(draft.tools) ? draft.tools : []
	};
}

/** The new entries that the answers of a draft use; `undefined` when none. */
export function usedEntries(draft: object): NewEntries | undefined {
	const entries = entriesIn(draft);
	const used = usedIds(draft as Record<string, unknown>);
	const kept = entrySources.flatMap((source) => {
		const list = Object.entries(entries?.[source] ?? {}).filter(([id]) =>
			used[source].includes(id)
		);
		return list.length ? [[source, Object.fromEntries(list)] as const] : [];
	});
	return kept.length ? Object.fromEntries(kept) : undefined;
}

/** A draft without the new entries no answer uses. */
export function pruneNewEntries<T extends object>(draft: T): T {
	if (!('new_entries' in draft)) return draft;
	const { new_entries: _, ...rest } = draft; // eslint-disable-line @typescript-eslint/no-unused-vars
	const kept = usedEntries(draft);
	return (kept ? { ...rest, new_entries: kept } : rest) as T;
}
