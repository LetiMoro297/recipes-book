import { ingredientsLabel, listsLabel, recipesLabel, usersLabel } from './labels.ts';
import { cardIndexPath, ingredientsPath, listsPath, usersPath } from './urls.ts';

const entries = [
	{ label: recipesLabel, href: cardIndexPath },
	{ label: ingredientsLabel, href: ingredientsPath }
];
const ownerEntries = [
	...entries,
	{ label: listsLabel, href: listsPath },
	{ label: usersLabel, href: usersPath }
];

export const menuEntries = (isOwner: boolean) => (isOwner ? ownerEntries : entries);

/** The menu entry of the page at `pathname` (no query, no hash), if any. */
export const currentEntry = (pathname: string) => ownerEntries.find((e) => e.href === pathname);
