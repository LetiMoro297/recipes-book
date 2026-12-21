/**
 * An error shown on the summary: `field` is the screen that fixes it, when there is one; `entry` names the entry
 * screen (of a list or of a new ingredient, by its position) that fixes it.
 */
export type PageError = {
	field?: string;
	message: string;
	entry?: { number: number; field: string };
};
