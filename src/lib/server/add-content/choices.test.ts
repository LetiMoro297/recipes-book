import { expect, it } from 'vitest';
import { ingredientWith, migratedDb, validContent, y } from '../content/test-support.ts';
import { replaceContent } from '../content/write.ts';
import { readChoices } from './choices.ts';

it('reads the choices from the database only, courses in file order and the rest by name', () => {
	const db = migratedDb();
	replaceContent(
		db,
		validContent({
			lists: {
				units: y('- {id: g, name: g}', '- {id: cucchiaio, name: cucchiaio, plural: cucchiai}')
			},
			ingredients: {
				zucchero: ingredientWith('name: Zucchero'),
				aglio: ingredientWith('name: Aglio')
			},
			recipes: {}
		})
	);
	// No content folder exists for this database: nothing is read from files.
	expect(readChoices(db)).toEqual({
		courses: [
			{ id: 'primo', name: 'Primo' },
			{ id: 'dolce', name: 'Dolce' }
		],
		categories: [
			{ id: 'verdura', name: 'Verdura' },
			{ id: 'latticini', name: 'Latticini' }
		],
		units: [
			{ id: 'cucchiaio', name: 'cucchiaio', plural: 'cucchiai' },
			{ id: 'g', name: 'g' }
		],
		tools: [
			{ id: 'forno', name: 'Forno' },
			{ id: 'padella', name: 'Padella' }
		],
		ingredients: [
			{ id: 'aglio', name: 'Aglio' },
			{ id: 'zucchero', name: 'Zucchero' }
		]
	});
});
