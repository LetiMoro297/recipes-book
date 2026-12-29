import type { Allergen, Cost, CountryCode, Diet } from '../../content-codes.ts';

export const listFiles = {
	categories: 'ingredient-categories.yaml',
	courses: 'courses.yaml',
	tools: 'tools.yaml',
	units: 'units.yaml'
} as const;
export type ListName = keyof typeof listFiles;

/** The text of a file with its path (and its id, for recipes and ingredients). */
export type Source = { id: string; path: string; text: string };

export type PhotoFile = { name: string; bytes: Buffer };

/** The photo files of one folder, by kind. */
export type PhotoFolder = { dir: string; recipes: PhotoFile[]; ingredients: PhotoFile[] };

/** What `read` found on disk: the files with their contents, nothing checked yet. */
export type Snapshot = {
	lists: Partial<Record<ListName, Source>>;
	recipes: Source[];
	ingredients: Source[];
	photos: PhotoFolder;
};

export type Entry = { id: string; name: string; plural?: string };

export type Ingredient = {
	id: string;
	name: string;
	categoryId: string;
	cost: Cost;
	diet: Diet;
	description?: string;
	photo?: string;
	photoBytes?: Uint8Array;
	months: number[];
	origin: CountryCode[];
	allergens: Allergen[];
	noAllergens: boolean;
	/** As `Recipe.version`. */
	version?: number;
	/** Deleted on the site, kept for the recipes that use it. */
	deleted?: boolean;
	/** Written over the deleted ingredient of the same id. */
	restores?: boolean;
};

export type RecipeLine = {
	ingredientId: string;
	quantity?: number;
	unitId?: string;
	note?: string;
	group?: string;
};

export type Recipe = {
	id: string;
	title: string;
	indexTitle?: string;
	description: string;
	servings: number;
	prepMinutes: number;
	cookMinutes?: number;
	difficulty: number;
	courseId: string;
	source?: string;
	link?: string;
	/** Who added it, set on save; absent on the first load, which takes the column's default. */
	author?: string;
	/** As `author`: set when added from the site, the column's default on the first load. */
	version?: number;
	notes?: string;
	photo?: string;
	photoBytes?: Uint8Array;
	tools: string[];
	lines: RecipeLine[];
	steps: { text: string; group?: string }[];
};

/** Validated content, ready to be written to the database. */
export type Content = Record<ListName, Entry[]> & { ingredients: Ingredient[]; recipes: Recipe[] };
