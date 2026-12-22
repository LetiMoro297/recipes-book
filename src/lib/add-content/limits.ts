import { textTooLongError } from '../labels.ts';

/** The most entries of a list, and of the new ingredients of a recipe. */
export const maxEntries = 100;
/** The most characters of a text value. */
export const maxTextLength = 5000;

/** The Italian error of a text over the limit, or `undefined`. */
export const textLimitError = (text: string) =>
	text.length > maxTextLength ? textTooLongError : undefined;
