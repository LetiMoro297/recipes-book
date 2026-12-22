/** The id of a recipe or ingredient from its title or name: accents folded, lowercase, a-z, 0-9 and hyphens; `''` when nothing is left. */
export const idFromName = (name: string) =>
	name
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
