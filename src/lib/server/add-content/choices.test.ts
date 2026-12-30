import { expect, it } from 'vitest';
import { ingredientWith, rows, testDb, validContent, y } from '../content/test-support.ts';
import { writeContent } from '../content/write.ts';
import { readChoices } from './choices.ts';

const { db } = await testDb();

it('reads the choices from the database only, courses in the stored order and the rest by name', async () => {
	await writeContent(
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
	expect(await readChoices(db)).toEqual({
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

it('orders courses by position, with gaps, then by id', async () => {
	await writeContent(db, validContent());
	await rows(db, "update course set position = case id when 'primo' then 5 else 2 end");
	await rows(
		db,
		"insert into course values ('contorno', 'Contorno', 3), ('antipasto', 'Antipasto', 3)"
	);
	expect((await readChoices(db)).courses.map((c) => c.id)).toEqual([
		'dolce',
		'antipasto',
		'contorno',
		'primo'
	]);
});
