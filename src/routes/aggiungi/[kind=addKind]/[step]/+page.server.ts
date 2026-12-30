import { error, fail, redirect } from '@sveltejs/kit';
import { hasScreen, summaryId } from '../../../../lib/add-content/flow.ts';
import { requireCanAdd } from '../../../../lib/server/access/sign-in.ts';
import { readChoices } from '../../../../lib/server/add-content/choices.ts';
import { authorName } from '../../../../lib/server/access/author.ts';
import { readSaveForm } from '../../../../lib/server/add-content/form.ts';
import { saveAddition } from '../../../../lib/server/add-content/save.ts';
import {
	parseIngredientDraft,
	parseRecipeDraft
} from '../../../../lib/server/add-content/submit.ts';
import { getDb } from '../../../../lib/server/db/site.ts';
import { addKindOf, ingredientPath, recipePath } from '../../../../lib/urls.ts';

export const load = ({ locals, params }) => {
	requireCanAdd(locals);
	const kind = addKindOf(params.kind);
	if (!kind || !hasScreen(kind, params.step)) error(404);
};

export const actions = {
	/** Saves the draft with its photos and opens the page of the new item, or answers why nothing was saved. */
	save: async ({ locals, params, request }) => {
		requireCanAdd(locals);
		const kind = addKindOf(params.kind);
		if (!kind || params.step !== summaryId) error(404);
		const read = await readSaveForm(request);
		if (!read.ok) return read.failure;
		const { form } = read;

		const db = getDb();
		const choices = await readChoices(db);
		const draft = form.get('draft');
		const parsed =
			kind === 'recipe' ? parseRecipeDraft(draft, choices) : parseIngredientDraft(draft, choices);
		if (!parsed.ok) return fail(400, { errors: parsed.errors });
		const addition =
			'recipe' in parsed.draft
				? parsed.draft
				: {
						ingredients: [parsed.draft],
						newEntries: 'newEntries' in parsed ? parsed.newEntries : undefined
					};
		const { id, ...names } = locals.user!;
		const saved = await saveAddition(db, id, authorName(names), addition, form);
		if (!saved.ok) return fail(saved.status, { errors: saved.errors });
		redirect(303, kind === 'recipe' ? recipePath(saved.id) : ingredientPath(saved.id));
	}
};
