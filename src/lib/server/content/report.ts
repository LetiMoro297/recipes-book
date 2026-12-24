import { formatErrors } from './errors.ts';
import type { ImportResult } from './import.ts';

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Says how an import went, for the commands: with errors, the process exits non-zero. */
export function reportImport(result: ImportResult) {
	if (!result.ok) {
		console.error(formatErrors(result.errors));
		process.exitCode = 1;
	} else if (result.alreadyLoaded) {
		console.log('Content already loaded: the database was not changed.');
	} else {
		console.log(
			`Content imported: ${count(result.recipes, 'recipe')} and ${count(result.ingredients, 'ingredient')}.`
		);
	}
}
