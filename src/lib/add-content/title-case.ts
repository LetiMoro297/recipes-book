/**
 * The casing of a trimmed recipe title: `kept` has the first letter upper case and the rest as typed;
 * `suggested` also has the rest lower case, and exists only when that differs.
 */
export function titleCase(title: string): { kept: string; suggested?: string } {
	// The first letter, not the first character: a quote, bracket or digit may precede it.
	const capitalise = (text: string) => text.replace(/\p{L}/u, (letter) => letter.toUpperCase());
	const kept = capitalise(title);
	const suggested = capitalise(title.toLowerCase());
	return suggested === kept ? { kept } : { kept, suggested };
}
