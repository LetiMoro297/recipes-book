import { error, fail, redirect } from '@sveltejs/kit';
import { hasScreen, summaryId } from '../../../../lib/add-content/flow.ts';
import { pendingOf } from '../../../../lib/add-content/lists.ts';
import { checkAddition } from '../../../../lib/server/add-content/check.ts';
import { readChoices } from '../../../../lib/server/add-content/choices.ts';
import { readExisting } from '../../../../lib/server/add-content/existing.ts';
import { photoFolderOf, save } from '../../../../lib/server/add-content/save.ts';
import {
	pageErrors,
	parseIngredientDraft,
	parseRecipeDraft
} from '../../../../lib/server/add-content/submit.ts';
import {
	defaultContentPath,
	defaultPhotosInboxPath,
	defaultPhotosPath
} from '../../../../lib/server/content/paths.ts';
import { getDb } from '../../../../lib/server/db/index.ts';
import { addKindOf, ingredientPath, recipePath } from '../../../../lib/urls.ts';

export const load = ({ params }) => {
	const kind = addKindOf(params.kind);
	if (!kind || !hasScreen(kind, params.step)) error(404);
	const inbox = defaultPhotosInboxPath();
	return {
		photoFolders: {
			recipe: photoFolderOf(inbox, 'recipe'),
			ingredient: photoFolderOf(inbox, 'ingredient')
		}
	};
};

const paths = () => ({
	contentPath: defaultContentPath(),
	photosPath: defaultPhotosPath(),
	photosInboxPath: defaultPhotosInboxPath()
});

export const actions = {
	/**
	 * Saves the summary's addition. The draft is untrusted: it is parsed and checked again, then `save` writes.
	 * An ingredient saves one ingredient; a recipe its new ingredients first, then itself.
	 */
	save: async ({ params, request }) => {
		const kind = addKindOf(params.kind);
		if (!kind || params.step !== summaryId) error(404);
		const db = getDb();
		const text = (await request.formData()).get('draft');
		const choices = readChoices(db);
		if (kind === 'ingredient') {
			const parsed = parseIngredientDraft(text, choices);
			if (!parsed.ok) return fail(400, { errors: parsed.errors });
			const check = checkAddition(
				{ ingredients: [parsed.draft] },
				readExisting(defaultContentPath())
			);
			if (!check.ok) return fail(422, { errors: pageErrors(check) });
			const result = await save(check, db, paths());
			if (!result.ok) return fail(500, { errors: pageErrors(result) });
			redirect(303, ingredientPath(result.saved[0].id));
		}
		const parsed = parseRecipeDraft(text, choices);
		if (!parsed.ok) return fail(400, { errors: parsed.errors });
		const { recipe, ingredients } = parsed.draft;
		const pending = pendingOf(recipe, choices);
		const check = checkAddition({ recipe, ingredients }, readExisting(defaultContentPath()));
		if (!check.ok) return fail(422, { errors: pageErrors(check, pending) });
		const result = await save(check, db, paths());
		if (!result.ok) return fail(500, { errors: pageErrors(result, pending) });
		redirect(303, recipePath(result.saved.find((s) => s.kind === 'recipe')!.id));
	}
};
