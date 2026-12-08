const collator = new Intl.Collator('it', { sensitivity: 'base' });

/** Italian alphabetical order, ignoring case and accents; equal names are ordered by id. */
export const byName = (a: { id: string; name: string }, b: { id: string; name: string }) =>
	collator.compare(a.name, b.name) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
