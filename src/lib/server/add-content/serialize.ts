import { Document, isSeq } from 'yaml';
import type { IngredientDraft, RecipeDraft } from '../../add-content/draft.ts';

/** A trimmed text, or undefined when blank. */
const clean = (s?: string) => s?.trim() || undefined;
const list = <T>(values?: T[]) => (values?.length ? values : undefined);

/** YAML 1.2 as the import reads it: undefined values skipped, lists of plain values as `[a, b]`, no folding. */
function toYaml(value: Record<string, unknown>, flow: string[]) {
	const doc = new Document(value, { version: '1.2' });
	for (const key of flow) {
		const node = doc.get(key, true);
		if (isSeq(node)) node.flow = true;
	}
	return doc.toString({ lineWidth: 0, flowCollectionPadding: false });
}

/**
 * The recipe file text: fields in template order; groups written only when the list is grouped. Repairs nothing.
 * `author` is for the backup only: the import refuses it.
 */
export const recipeToYaml = (d: RecipeDraft, author?: string) =>
	toYaml(
		{
			title: clean(d.title),
			index_title: clean(d.index_title),
			description: clean(d.description),
			servings: d.servings,
			prep_minutes: d.prep_minutes,
			cook_minutes: d.cook_minutes,
			difficulty: d.difficulty,
			course: clean(d.course),
			source: clean(d.source),
			link: clean(d.link),
			notes: clean(d.notes),
			tools: list(d.tools?.map((t) => t.trim())),
			ingredients: d.ingredients.map((l) => ({
				ingredient: clean(l.ingredient),
				quantity: l.quantity,
				unit: clean(l.unit),
				note: clean(l.note),
				group: d.lines_grouped ? clean(l.group) : undefined
			})),
			steps: d.steps.map((s) =>
				d.steps_grouped && clean(s.group)
					? { group: clean(s.group), text: clean(s.text) }
					: (clean(s.text) ?? '')
			),
			author
		},
		['tools']
	);

/** The ingredient file text: fields in template order, skipped optionals not written. */
export const ingredientToYaml = (d: IngredientDraft, deleted?: boolean) =>
	toYaml(
		{
			name: clean(d.name),
			category: clean(d.category),
			cost: d.cost,
			diet: d.diet,
			description: clean(d.description),
			months: list(d.months),
			origin: list(d.origin),
			allergens: list(d.allergens),
			// For the backup only, as `author`: the wizard never sets it.
			deleted: deleted || undefined
		},
		['months', 'origin', 'allergens']
	);
