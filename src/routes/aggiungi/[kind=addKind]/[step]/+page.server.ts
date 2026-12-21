import { error, fail, redirect } from '@sveltejs/kit';
import { flowOf, screenById, summaryId } from '../../../../lib/add-content/flow.ts';
import { checkAddition } from '../../../../lib/server/add-content/check.ts';
import { readChoices } from '../../../../lib/server/add-content/choices.ts';
import { readExisting } from '../../../../lib/server/add-content/existing.ts';
import { save } from '../../../../lib/server/add-content/save.ts';
import { pageErrors, parseIngredientDraft } from '../../../../lib/server/add-content/submit.ts';
import {
	defaultContentPath,
	defaultPhotosInboxPath,
	defaultPhotosPath
} from '../../../../lib/server/content/paths.ts';
import { getDb } from '../../../../lib/server/db/index.ts';
import { addKindOf, ingredientPath } from '../../../../lib/urls.ts';

export const load = ({ params }) => {
	const kind = addKindOf(params.kind);
	if (!kind || !screenById(flowOf(kind), params.step)) error(404);
};

export const actions = {
	/** Saves the ingredient of the summary. The draft is untrusted: checked again, then `save` writes. */
	save: async ({ params, request }) => {
		if (addKindOf(params.kind) !== 'ingredient' || params.step !== summaryId) error(404);
		const db = getDb();
		const parsed = parseIngredientDraft((await request.formData()).get('draft'), readChoices(db));
		if (!parsed.ok) return fail(400, { errors: parsed.errors });
		const check = checkAddition(
			{ ingredients: [parsed.draft] },
			readExisting(defaultContentPath())
		);
		if (!check.ok) return fail(422, { errors: pageErrors(check) });
		const result = await save(check, db, {
			contentPath: defaultContentPath(),
			photosPath: defaultPhotosPath(),
			photosInboxPath: defaultPhotosInboxPath()
		});
		if (!result.ok) return fail(500, { errors: pageErrors(result) });
		redirect(303, ingredientPath(result.saved[0].id));
	}
};
