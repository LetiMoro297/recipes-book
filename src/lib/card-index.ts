import { indexKey, indexLetter } from './index-key.ts';
import { byName } from './sort.ts';

type Filed = { id: string; title: string; indexTitle?: string | null };

/** The 26 letters of the dividers, `A` to `Z`. */
export const indexLetters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

/** Where the tab of a divider sits along the travel: `A` 0, `Z` 1, equal steps; 0 for any other character. */
export const dividerPosition = (letter: string) => {
	const index = indexLetters.indexOf(letter);
	return index < 0 ? 0 : index / (indexLetters.length - 1);
};

const key = (r: Filed) => ({ id: r.id, name: indexKey(r.title, r.indexTitle) });

/** Italian order of the index keys, ignoring case and accents; equal keys are ordered by id. */
export const byIndexKey = (a: Filed, b: Filed) => byName(key(a), key(b));

/** The 26 dividers in letter order, each with its cards sorted by index key. */
export const fileCards = <T extends Filed>(cards: T[]) => {
	const sorted = [...cards].sort(byIndexKey);
	return indexLetters.map((letter) => ({
		letter,
		cards: sorted.filter((c) => indexLetter(key(c).name) === letter)
	}));
};

/** The title split at the first occurrence of its index title; the whole title is the index part without it. */
export const titleParts = (title: string, indexTitle?: string | null) => {
	const at = indexTitle ? title.indexOf(indexTitle) : -1;
	if (at < 0) return { before: '', index: title, after: '' };
	return {
		before: title.slice(0, at),
		index: indexTitle!,
		after: title.slice(at + indexTitle!.length)
	};
};

/** The ingredients of the lines, each once, in order of first appearance. */
export const cardIngredients = (lines: { id: string; name: string; missing?: boolean }[]) => [
	...new Map(
		lines.map(({ id, name, missing }) => [id, { id, name, ...(missing && { missing }) }])
	).values()
];

/** The id named by a URL hash (`#torta`) when it is one of `ids`. */
export const openCardId = (hash: string, ids: string[]) => {
	const id = hash.slice(1);
	return ids.includes(id) ? id : undefined;
};
