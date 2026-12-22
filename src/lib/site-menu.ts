import { ingredientsLabel, recipesLabel } from './labels.ts';
import { cardIndexPath, ingredientsPath } from './urls.ts';

export const menuEntries = [
	{ label: recipesLabel, href: cardIndexPath },
	{ label: ingredientsLabel, href: ingredientsPath }
];

/** The menu entry of the page at `pathname` (no query, no hash), if any. */
export const currentEntry = (pathname: string) => menuEntries.find((e) => e.href === pathname);
