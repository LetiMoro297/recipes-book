/**
 * The casing of a trimmed recipe title: `kept` has the first letter upper case and the rest as typed;
 * `suggested` also has the rest lower case, and exists only when that differs.
 */
export function titleCase(title: string): { kept: string; suggested?: string } {
	const [first = '', ...rest] = title;
	const initial = first.toUpperCase();
	const kept = initial + rest.join('');
	const suggested = initial + rest.join('').toLowerCase();
	return suggested === kept ? { kept } : { kept, suggested };
}
