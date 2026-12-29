import { error, fail, redirect } from '@sveltejs/kit';
import { hasScreen, summaryId } from '../../../../../lib/add-content/flow.ts';
import { requireCanEdit } from '../../../../../lib/server/access/sign-in.ts';
import { readSaveForm } from '../../../../../lib/server/add-content/form.ts';
import { saveIngredientEdit, saveRecipeEdit } from '../../../../../lib/server/add-content/save.ts';
import { getDb } from '../../../../../lib/server/db/site.ts';
import { addKindOf, itemPath } from '../../../../../lib/urls.ts';

export const load = ({ locals, params }) => {
	requireCanEdit(locals);
	const kind = addKindOf(params.kind);
	if (!kind || !hasScreen(kind, params.step)) error(404);
};

export const actions = {
	/** Saves the edit with its photos and opens the page of the item, or answers why nothing was saved. */
	save: async ({ locals, params, request }) => {
		requireCanEdit(locals);
		const kind = addKindOf(params.kind);
		if (!kind || params.step !== summaryId) error(404);
		const read = await readSaveForm(request);
		if (!read.ok) return read.failure;
		const save = kind === 'recipe' ? saveRecipeEdit : saveIngredientEdit;
		const saved = await save(getDb(), locals.user!.id, params.id, read.form);
		if (!saved) error(404);
		if (!saved.ok) return fail(saved.status, { errors: saved.errors });
		redirect(303, itemPath(kind, saved.id));
	}
};
