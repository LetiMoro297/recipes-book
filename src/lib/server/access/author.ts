/** The first name to sign a recipe with, never a surname taken from the given name and never an email. */
export function authorName({ name, givenName }: { name: string; givenName: string | null }) {
	const usable = (value?: string) => {
		const text = value?.trim();
		return text && !text.includes('@') ? text : undefined;
	};
	return (
		usable(givenName ?? undefined) ?? usable(name.trim().split(/\s+/)[0]) ?? 'Utente senza nome'
	);
}
