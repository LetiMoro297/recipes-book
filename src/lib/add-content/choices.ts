import type { Field, Option } from './fields.ts';

export type Choice = { id: string; name: string };

/** The lists the choice fields take their options from, as `readChoices` gives them. */
export type Choices = {
	courses: Choice[];
	categories: Choice[];
	units: (Choice & { plural?: string })[];
	tools: Choice[];
	ingredients: Choice[];
	/** Only in the edit of a recipe: the deleted ingredients it uses, which its lines may keep. */
	kept?: Choice[];
};

export type ChoiceSource = Exclude<keyof Choices, 'kept'>;

/** The options of a choice field: its fixed ones, or those of its source. */
export const choicesOf = (field: Field, choices: Choices): Option[] =>
	field.options ??
	(field.source
		? choices[field.source].map((c) => ({
				value: c.id,
				label: c.name,
				...('plural' in c && c.plural && { plural: c.plural })
			}))
		: []);
