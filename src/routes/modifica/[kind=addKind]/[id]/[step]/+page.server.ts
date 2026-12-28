import { error, fail, redirect } from '@sveltejs/kit';
import { hasScreen, summaryId } from '../../../../../lib/add-content/flow.ts';
import { requireCanEdit } from '../../../../../lib/server/access/sign-in.ts';
import { readSaveForm } from '../../../../../lib/server/add-content/form.ts';
import { saveRecipeEdit } from '../../../../../lib/server/add-content/save.ts';
import { getDb } from '../../../../../lib/server/db/site.ts';
import { addKindOf, recipePath } from '../../../../../lib/urls.ts';

export const load = ({ locals, params }) => {
	requireCanEdit(locals);
	if (!hasScreen('recipe', params.step)) error(404);
};

export const actions = {
	/** Saves the edit with its photos and opens the page of the recipe, or answers why nothing was saved. */
	save: async ({ locals, params, request }) => {
		requireCanEdit(locals);
		if (addKindOf(params.kind) !== 'recipe' || params.step !== summaryId) error(404);
		const read = await readSaveForm(request);
		if (!read.ok) return read.failure;
		const saved = await saveRecipeEdit(getDb(), locals.user!.id, params.id, read.form);
		if (!saved) error(404);
		if (!saved.ok) return fail(saved.status, { errors: saved.errors });
		redirect(303, recipePath(saved.id));
	}
};
