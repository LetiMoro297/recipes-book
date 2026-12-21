import { describe, expect, it } from 'vitest';
import type { Choices } from '../../add-content/choices.ts';
import { pageErrors, parseIngredientDraft } from './submit.ts';

const choices: Choices = {
	courses: [],
	categories: [{ id: 'verdura', name: 'Verdura' }],
	units: [],
	tools: [],
	ingredients: []
};
const valid = { name: 'Zenzero', category: 'verdura', cost: 'low', diet: 'vegan' };
const parse = (value: unknown) => parseIngredientDraft(JSON.stringify(value), choices);

describe('parseIngredientDraft', () => {
	it('keeps a valid draft, unknown keys dropped', () => {
		expect(parse({ ...valid, months: [1, 2], extra: 'x', steps: [] })).toEqual({
			ok: true,
			draft: { ...valid, months: [1, 2] }
		});
	});

	it('gives Italian errors per field', () => {
		expect(parse({ ...valid, cost: 'free', name: 5 })).toEqual({
			ok: false,
			errors: [
				{ field: 'name', message: 'Questa risposta non è del tipo giusto.' },
				{ field: 'cost', message: '"free" non è tra le scelte possibili.' }
			]
		});
		expect(parse({ ...valid, name: undefined })).toEqual({
			ok: false,
			errors: [{ field: 'name', message: 'Questa risposta è obbligatoria.' }]
		});
		expect(parse({ ...valid, category: 'carne' })).toEqual({
			ok: false,
			errors: [{ field: 'category', message: '"carne" non è tra le scelte possibili.' }]
		});
	});

	it('refuses what is not a JSON object, without throwing', () => {
		for (const text of ['{', 'null', '[]', '"x"', undefined, 3])
			expect(parseIngredientDraft(text, choices)).toEqual({
				ok: false,
				errors: [{ message: 'La bozza inviata non è valida.' }]
			});
	});
});

describe('pageErrors', () => {
	it('lists the errors of a check and of a save', () => {
		const target = { kind: 'ingredient' as const, id: 'zenzero' };
		expect(
			pageErrors({
				ok: false,
				errors: [{ target, field: 'name', message: 'Esiste.' }],
				contentErrors: [{ path: 'content/x.yaml', line: 2, message: 'bad' }]
			})
		).toEqual([
			{ field: 'name', message: 'Esiste.' },
			{ message: 'content/x.yaml:2: bad\n1 error: the database was not changed.' }
		]);
		expect(pageErrors({ ok: false, step: 'write', message: 'No.' })).toEqual([{ message: 'No.' }]);
	});
});
