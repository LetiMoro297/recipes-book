import type { EntrySource } from './add-content/new-entries.ts';

export type Section = 'recipes' | 'ingredients';

/** The Italian path word of each section (the English words are the content folders and tables). */
export const sections = { recipes: 'ricette', ingredients: 'ingredienti' } as const;

export const photoWord = 'foto';

// Ids contain only a-z, 0-9 and "-" (checked by the content import): no escaping needed.
export const recipePath = (id: string) => `/${sections.recipes}/${id}`;
export const ingredientPath = (id: string) => `/${sections.ingredients}/${id}`;

/** The URL of the photo of a recipe or ingredient row, or `undefined` when it has none. */
export const photoPath = (section: Section, item: { id: string; photo?: string | null }) =>
	item.photo ? `/${photoWord}/${sections[section]}/${item.id}` : undefined;

export const cardIndexPath = '/schedario';
export const cardPath = (id: string) => `${cardIndexPath}#${id}`;
export const ingredientsPath = `/${sections.ingredients}`;

export type AddKind = 'recipe' | 'ingredient';

/** The Italian path word of each kind of content that can be added. */
export const addKinds = { recipe: 'ricetta', ingredient: 'ingrediente' } as const;

export const addPath = '/aggiungi';
/** The path word of the last screen of a flow. */
export const summaryId = 'riepilogo';

/** The page of a recipe or ingredient. */
export const itemPath = (kind: AddKind, id: string) =>
	kind === 'recipe' ? recipePath(id) : ingredientPath(id);

/** The page one level up, where the back button goes. */
export const parentPath = (pathname: string) =>
	pathname.startsWith(`/${sections.recipes}/`)
		? cardIndexPath
		: pathname.startsWith(`${ingredientsPath}/`)
			? ingredientsPath
			: pathname.startsWith(`${addPath}/`)
				? addPath
				: pathname.startsWith(`${listsPath}/`)
					? listsPath
					: editedPath(pathname);
/** The page of the item an edit address is about, else the home. */
const editedPath = (pathname: string) => {
	const [, , word, id] = pathname.split('/');
	const kind = addKindOf(word);
	return kind && pathname.startsWith(editFlowPath(kind, '')) ? itemPath(kind, id) : '/';
};
export const addFlowPath = (kind: AddKind) => `${addPath}/${addKinds[kind]}`;
export const addScreenPath = (kind: AddKind, screen: string) => `${addFlowPath(kind)}/${screen}`;
/** The screen of field `field` of entry `number` (from 1) of the list `list`. */
export const addEntryPath = (kind: AddKind, list: string, number: number, field: string) =>
	`${addScreenPath(kind, list)}/${number}/${field}`;

/** The edit of an existing item, whose screens mirror those of adding. */
export const editFlowPath = (kind: AddKind, id: string) => `/modifica/${addKinds[kind]}/${id}`;
export const editScreenPath = (kind: AddKind, id: string, screen: string) =>
	`${editFlowPath(kind, id)}/${screen}`;
export const editEntryPath = (
	kind: AddKind,
	id: string,
	list: string,
	number: number,
	field: string
) => `${editScreenPath(kind, id, list)}/${number}/${field}`;

/** The kind of an Italian path word, or `undefined`. */
export const addKindOf = (word: string) =>
	(Object.keys(addKinds) as AddKind[]).find((k) => addKinds[k] === word);

export const listsPath = '/gestione';
/** The Italian path word of each list. */
export const listWords = {
	courses: 'portate',
	categories: 'categorie',
	units: 'unita',
	tools: 'strumenti'
} as const satisfies Record<EntrySource, string>;
/** The list of an Italian path word, or `undefined`. */
export const listOf = (word: unknown) =>
	(Object.keys(listWords) as EntrySource[]).find((s) => listWords[s] === word);
/** The page of a list entry. */
export const listEntryPath = (source: EntrySource, id: string) =>
	`${listsPath}/${listWords[source]}/${id}`;

export const signInPath = '/accesso';
/** Where Google sends the browser back: registered in the Google client. */
export const googleReturnPath = `${signInPath}/google`;
export const signOutPath = '/esci';
export const usersPath = '/utenti';
export const invitePath = (token: string) => `/invito/${token}`;
