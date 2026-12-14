/** The index key of a recipe: its index title when written, otherwise its title. */
export function indexKey(title: string, indexTitle?: string | null): string {
	return indexTitle || title;
}

/** The index letter of a key: its first character, accent removed, in capitals; undefined unless A–Z. */
export function indexLetter(key: string): string | undefined {
	const letter = key.normalize('NFD').charAt(0).toUpperCase();
	return /^[A-Z]$/.test(letter) ? letter : undefined;
}
