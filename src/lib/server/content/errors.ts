/** A problem found in the content. `path` is a file or folder (or `database`), `line` is 1-based. */
export type ContentError = { path: string; line?: number; message: string };

export const byLocation = (a: ContentError, b: ContentError) =>
	a.path === b.path ? (a.line ?? 0) - (b.line ?? 0) : a.path < b.path ? -1 : 1;

/** One `<path>:<line>: <message>` line per error, ordered by path and line, then the count. */
export function formatErrors(errors: ContentError[]) {
	const lines = [...errors]
		.sort(byLocation)
		.map(({ path, line, message }) => `${path}${line ? `:${line}` : ''}: ${message}`);
	const n = errors.length;
	return [...lines, `${n} ${n === 1 ? 'error' : 'errors'}: the database was not changed.`].join(
		'\n'
	);
}
