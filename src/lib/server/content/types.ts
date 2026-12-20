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

/** The photo file names of one folder, by kind. */
export type PhotoFolder = { dir: string; recipes: string[]; ingredients: string[] };

/** What `read` found on disk: file contents and photo file names, nothing checked yet. */
export type Snapshot = {
	lists: Partial<Record<ListName, Source>>;
	recipes: Source[];
	ingredients: Source[];
	photos: PhotoFolder;
	inbox: PhotoFolder;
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
	months: number[];
	origin: CountryCode[];
	allergens: Allergen[];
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
	notes?: string;
	photo?: string;
	tools: string[];
	lines: RecipeLine[];
	steps: { text: string; group?: string }[];
};

/** A photo to shrink into `target`, in the photos folder. An inbox photo is never deleted: its original stays. */
export type PhotoFile = { path: string; target: string; inbox: boolean };

/** Validated content, ready to be written to the database. */
export type Content = Record<ListName, Entry[]> & { ingredients: Ingredient[]; recipes: Recipe[] };
