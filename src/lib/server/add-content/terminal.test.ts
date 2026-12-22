import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Choices } from '../../add-content/choices.ts';
import { lineFields, recipeFields } from '../../add-content/fields.ts';
import type { Field } from '../../add-content/fields.ts';
import { importContent } from '../content/import.ts';
import { dump, migratedDb, project } from '../content/test-support.ts';
import type { Db } from '../db/index.ts';
import { checkAddition } from './check.ts';
import type { CheckResult } from './check.ts';
import { readChoices } from './choices.ts';
import { readExisting } from './existing.ts';
import {
	Aborted,
	askField,
	askIngredient,
	askKind,
	askRecipe,
	completeAddition,
	runAddContent,
	saveAddition
} from './terminal.ts';
import type { Context } from './terminal.ts';
import type { Io } from './terminal-io.ts';

/** An `Io` giving the answers in turn (`null`, the end of input, once they run out) and collecting the output. */
function scripted(answers: (string | null)[]) {
	const prompts: string[] = [];
	const out: string[] = [];
	const err: string[] = [];
	const io: Io = {
		ask: async (prompt) => {
			prompts.push(prompt);
			const next = answers.shift();
			return next === undefined ? null : next;
		},
		write: (text) => out.push(text),
		error: (text) => err.push(text)
	};
	return { io, prompts, out, err };
}

const choices: Choices = {
	courses: [
		{ id: 'primo', name: 'Primo' },
		{ id: 'dolce', name: 'Dolce' }
	],
	categories: [{ id: 'verdura', name: 'Verdura' }],
	units: [
		{ id: 'g', name: 'g' },
		{ id: 'cucchiaio', name: 'cucchiaio' }
	],
	tools: [
		{ id: 'forno', name: 'Forno' },
		{ id: 'padella', name: 'Padella' }
	],
	ingredients: [{ id: 'pomodoro', name: 'Pomodoro' }]
};

const fieldOf = (list: Field[], key: string) => {
	const field = list.find((f) => f.key === key);
	if (!field) throw new Error(`no field ${key}`);
	return field;
};

// The check is passed through, except when a test sets its result for one call.
vi.mock('./check.ts', async (importOriginal) => {
	const actual = await importOriginal<typeof import('./check.ts')>();
	return { ...actual, checkAddition: vi.fn(actual.checkAddition) };
});

const temp: string[] = [];
const dbs: Db[] = [];
afterEach(() => {
	for (const db of dbs.splice(0)) db.$client.close();
	for (const path of temp.splice(0)) rmSync(path, { recursive: true, force: true });
});

/** A temporary project (`project()` with `files`), imported into a migrated database, and the flow's context over it. */
async function setup(answers: (string | null)[], files: Parameters<typeof project>[0] = {}) {
	const s = scripted(answers);
	const paths = project(files);
	const db = migratedDb();
	temp.push(paths.root, dirname(db.$client.name));
	dbs.push(db);
	expect((await importContent(db, paths)).ok).toBe(true);
	const ctx: Context = {
		io: s.io,
		choices: readChoices(db),
		existing: readExisting(paths.contentPath)
	};
	return { s, ctx, paths, db };
}

describe('title casing', () => {
	const title = fieldOf(recipeFields, 'title');

	it.each([
		['s', 'torta al Cioccolato', 'Torta al cioccolato'],
		['n', 'torta Sacher', 'Torta Sacher']
	])('answers %s to the suggestion for %s', async (confirmation, typed, stored) => {
		const s = scripted([typed, confirmation]);
		expect(await askField(s.io, title, choices)).toBe(stored);
		expect(s.prompts[1]).toContain('(s/n)');
	});

	it('words the confirmation with both titles', async () => {
		const s = scripted(['torta al Cioccolato', 's']);
		await askField(s.io, title, choices);
		expect(s.prompts[1]).toBe(
			'Scrivere «Torta al cioccolato» invece di «Torta al Cioccolato»? (s/n)\n> '
		);
	});

	it('asks nothing when there is no suggestion', async () => {
		const s = scripted(['torta al limone']);
		expect(await askField(s.io, title, choices)).toBe('Torta al limone');
		expect(s.prompts).toHaveLength(1);
	});

	it('confirms a title asked again after an error', async () => {
		const { s, ctx } = await setup([
			'n',
			'n',
			'Pasta',
			'',
			'Veloce.',
			'2',
			'5',
			'',
			'1',
			'primo',
			'',
			'',
			'',
			'pomodoro',
			'',
			'',
			'n',
			'Cuocere.',
			'n',
			'torta Bis',
			's'
		]);
		const recipe = await askRecipe(s.io, ctx.choices);
		const check = await completeAddition(ctx, { recipe, ingredients: [] });
		expect(s.out.join('\n')).toContain('esiste già');
		expect(check.files[0].text).toContain('title: Torta bis');
	});
});

describe('errors before writing', () => {
	// The eleven questions before the lists: title to tools.
	const scalars = ['Sugo semplice', '', 'Veloce.', '2', '5', '', '1', 'primo', '', '', ''];

	it('asks the new ingredient after the whole recipe, which comes first in the files', async () => {
		const { s, ctx, paths } = await setup([
			'n',
			'n',
			...scalars,
			'Peperoncino',
			's',
			'',
			'',
			'n',
			'Cuocere.',
			'n',
			'1',
			'low',
			'vegan',
			'',
			'',
			'',
			''
		]);
		const recipe = await askRecipe(s.io, ctx.choices);
		const check = await completeAddition(ctx, { recipe, ingredients: [] });
		expect(check.files.map((f) => f.path)).toEqual([
			join(paths.contentPath, 'ingredients/peperoncino.yaml'),
			join(paths.contentPath, 'recipes/sugo-semplice.yaml')
		]);
		const asked = s.prompts.map((p) => p.split('\n')[0]);
		expect(asked.indexOf('Categoria?')).toBeGreaterThan(
			asked.findIndex((p) => p.startsWith('Un altro passaggio?'))
		);
	});

	it('prints an id already used and asks the title again', async () => {
		const { s, ctx } = await setup([
			'n',
			'n',
			'Pasta',
			...scalars.slice(1),
			'pomodoro',
			'',
			'',
			'n',
			'Cuocere.',
			'n',
			'Sugo semplice'
		]);
		const recipe = await askRecipe(s.io, ctx.choices);
		const check = await completeAddition(ctx, { recipe, ingredients: [] });
		expect(s.out.join('\n')).toContain('esiste già');
		expect(check.files.map((f) => f.id)).toEqual(['sugo-semplice']);
	});

	it('asks the index title again when it is not a part of the title, then saves the corrected one', async () => {
		const { s, ctx, paths, db } = await setup([
			'n',
			'n',
			'Sugo semplice',
			'carbonara',
			...scalars.slice(2),
			'pomodoro',
			'200',
			'g',
			'',
			'n',
			'Cuocere.',
			'n',
			'Sugo',
			's'
		]);
		const recipe = await askRecipe(s.io, ctx.choices);
		const check = await completeAddition(ctx, { recipe, ingredients: [] });
		expect(s.out.join('\n')).toContain("'carbonara' is not a part of the title 'Sugo semplice'");
		expect(s.prompts.filter((p) => p.startsWith('Titolo per lo schedario?'))).toHaveLength(2);
		expect(check.files[0].text).toContain('index_title: Sugo');
		expect(await saveAddition(s.io, { db, paths }, check)).toBe(0);
		expect(
			db.$client.prepare('select index_title from recipe where id = ?').pluck().get('sugo-semplice')
		).toBe('Sugo');
	});

	it('asks the name of an ingredient again when it is already used', async () => {
		const { s, ctx } = await setup(['Pomodoro', '1', 'low', 'vegan', '', '', '', '', 'Basilico']);
		const ingredient = await askIngredient(s.io, ctx.choices, {});
		const check = await completeAddition(ctx, { ingredients: [ingredient] });
		expect(check.files.map((f) => f.id)).toEqual(['basilico']);
		expect(s.out.join('\n')).toContain('esiste già');
	});
});

describe('summary, confirmation and save', () => {
	const scalars = ['Sugo semplice', '', 'Veloce.', '2', '5', '', '1', 'primo', '', '', ''];
	// A recipe with the new ingredient `peperoncino`, then the questions of that ingredient.
	const answers = [
		'n',
		'n',
		...scalars,
		'Peperoncino',
		's',
		'',
		'',
		'n',
		'Cuocere.',
		'n',
		'1',
		'low',
		'vegan',
		'',
		'',
		'',
		''
	];

	/** The checked addition of the recipe above, asked over `extra` answers that follow it. */
	async function checked(extra: (string | null)[]) {
		const set = await setup([...answers, ...extra]);
		const recipe = await askRecipe(set.s.io, set.ctx.choices);
		const check = await completeAddition(set.ctx, { recipe, ingredients: [] });
		return { ...set, check, before: readdirSync(set.paths.contentPath, { recursive: true }) };
	}

	it('prints the files, ingredients first, and writes nothing on a no', async () => {
		const { s, paths, db, check, before } = await checked(['n']);
		const rows = dump(db);
		expect(await saveAddition(s.io, { db, paths }, check)).toBe(0);
		const text = s.out.join('\n');
		expect(text.indexOf('peperoncino.yaml')).toBeLessThan(text.indexOf('sugo-semplice.yaml'));
		expect(text).toContain('Nulla è stato scritto.');
		expect(dump(db)).toEqual(rows);
		expect(readdirSync(paths.contentPath, { recursive: true })).toEqual(before);
	});

	it('stops at the confirmation when the input ends, with nothing written', async () => {
		const { s, paths, db, check, before } = await checked([]);
		await expect(saveAddition(s.io, { db, paths }, check)).rejects.toBeInstanceOf(Aborted);
		expect(readdirSync(paths.contentPath, { recursive: true })).toEqual(before);
	});

	it('saves the text of the summary, names the photo folders, and imports the rows', async () => {
		const { s, paths, db, check } = await checked(['s']);
		expect(await saveAddition(s.io, { db, paths }, check)).toBe(0);
		for (const file of check.files) expect(readFileSync(file.path, 'utf8')).toBe(file.text);
		const text = s.out.join('\n');
		expect(text).toContain(join(paths.photosInboxPath, 'ingredients'));
		expect(text).toContain(join(paths.photosInboxPath, 'recipes'));
		expect(text).toContain('non sono committati');
		expect(db.$client.prepare('select id from recipe').pluck().all()).toContain('sugo-semplice');
		expect(db.$client.prepare('select id from ingredient').pluck().all()).toContain('peperoncino');
	});

	it('fails when a file with an id appears after the summary, keeping the hand-made file', async () => {
		const { s, paths, db, check } = await checked(['s']);
		const handMade = join(paths.contentPath, 'ingredients/peperoncino.yaml');
		const io: Io = {
			...s.io,
			ask: (prompt) => {
				if (prompt.startsWith('Salvo?')) writeFileSync(handMade, 'name: A mano\n');
				return s.io.ask(prompt);
			}
		};
		expect(await saveAddition(io, { db, paths }, check)).toBe(1);
		expect(s.err.join('\n')).toContain('esiste già');
		expect(readFileSync(handMade, 'utf8')).toBe('name: A mano\n');
		expect(existsSync(join(paths.contentPath, 'recipes/sugo-semplice.yaml'))).toBe(false);
	});
});

describe('the command', () => {
	/** A project in a migrated database that is not imported yet: the command imports it first. */
	function bare(answers: (string | null)[], files: Parameters<typeof project>[0] = {}) {
		const s = scripted(answers);
		const paths = project(files);
		const db = migratedDb();
		temp.push(paths.root, dirname(db.$client.name));
		dbs.push(db);
		return { s, paths, db };
	}

	it('prints the import errors and asks nothing when the content is broken', async () => {
		const { s, paths, db } = bare([], { 'content/ingredients/rotto.yaml': 'name: Rotto\n' });
		expect(await runAddContent(s.io, { db, paths })).toBe(1);
		expect(s.prompts).toEqual([]);
		expect(s.err.join('\n')).toContain('rotto.yaml');
	});

	it('imports the content first, then asks the addition', async () => {
		const { s, paths, db } = bare(['2', 'Basilico', '1', 'low', 'vegan', '', '', '', '', 'n']);
		expect(await runAddContent(s.io, { db, paths })).toBe(0);
		expect(db.$client.prepare('select id from ingredient').pluck().all()).toContain('pomodoro');
		expect(s.out.join('\n')).toContain('Nulla è stato scritto.');
	});

	/** Runs the command on a recipe, with one check result refusing the addition; the content and the rows must not change. */
	async function refusedWith(check: CheckResult) {
		const answers = [
			'1',
			'n',
			'n',
			'Sugo semplice',
			'',
			'Veloce.',
			'2',
			'5',
			'',
			'1',
			'primo',
			'',
			'',
			'',
			'pomodoro',
			'200',
			'g',
			'',
			'n',
			'Cuocere.',
			'n'
		];
		const { s, paths, db } = bare(answers);
		await importContent(db, paths);
		const before = [readdirSync(paths.contentPath, { recursive: true }), dump(db)];
		vi.mocked(checkAddition).mockImplementationOnce(() => check);
		expect(await runAddContent(s.io, { db, paths })).toBe(1);
		expect([readdirSync(paths.contentPath, { recursive: true }), dump(db)]).toEqual(before);
		return s.out.join('\n');
	}

	it('ends with nothing written when an error names no field of the catalogue', async () => {
		const out = await refusedWith({
			ok: false,
			errors: [{ target: { kind: 'recipe', id: 'sugo-semplice' }, message: 'Errore senza campo.' }],
			contentErrors: []
		});
		expect(out).toContain('Errore senza campo.');
		expect(out).toContain('Nulla è stato scritto.');
	});

	it('ends with nothing written on a content error', async () => {
		const out = await refusedWith({
			ok: false,
			errors: [],
			contentErrors: [{ path: 'content/recipes/pasta.yaml', message: 'Errore di contenuto.' }]
		});
		expect(out).toContain('Errore di contenuto.');
		expect(out).toContain('Nulla è stato scritto.');
	});

	it('ends with nothing written, and code 1, when the input ends during a question', async () => {
		const { s, paths, db } = bare(['1']);
		const before = readdirSync(paths.contentPath, { recursive: true });
		expect(await runAddContent(s.io, { db, paths })).toBe(1);
		expect(s.out.join('\n')).toContain('Interrotto: nessun file è stato scritto.');
		expect(readdirSync(paths.contentPath, { recursive: true })).toEqual(before);
	});
});

describe('the package', () => {
	it('runs the command with content:add', () => {
		const pkg = JSON.parse(
			readFileSync(new URL('../../../../package.json', import.meta.url), 'utf8')
		);
		expect(pkg.scripts['content:add']).toBe('node scripts/add-content.ts');
	});
});

describe('one write seam', () => {
	it('imports no file-system module in the terminal sources', () => {
		for (const name of ['terminal.ts', 'terminal-io.ts']) {
			const source = readFileSync(new URL(`./${name}`, import.meta.url), 'utf8');
			expect(source).not.toMatch(/from ['"](node:)?fs(\/promises)?['"]/);
		}
	});
});

describe('questions from the core', () => {
	it('asks a wrong answer again with the core message', async () => {
		const s = scripted(['abc', '0', '4']);
		expect(await askField(s.io, fieldOf(recipeFields, 'servings'), choices)).toBe(4);
		expect(s.out).toEqual([
			'Scrivi un numero intero, almeno 1.',
			'Scrivi un numero intero, almeno 1.'
		]);
		expect(s.prompts).toHaveLength(3);
	});

	it('prints the question and hint of the field, with the skip hint when optional', async () => {
		const s = scripted(['']);
		await askField(s.io, fieldOf(recipeFields, 'index_title'), choices);
		expect(s.prompts[0]).toContain('Titolo per lo schedario?');
		expect(s.prompts[0]).toContain('(Invio per saltare)');
	});

	it('asks a required field again on an empty answer, and skips an optional one', async () => {
		const required = scripted(['', 'Pasta']);
		expect(await askField(required.io, fieldOf(recipeFields, 'title'), choices)).toBe('Pasta');
		expect(required.out).toEqual(['Questa risposta è obbligatoria.']);

		const optional = scripted(['']);
		expect(await askField(optional.io, fieldOf(recipeFields, 'source'), choices)).toBeUndefined();
		expect(optional.out).toEqual([]);
	});
});

describe('choosing', () => {
	it.each(['1', 'Primo', 'prim'])('takes the course for the answer %s', async (answer) => {
		const s = scripted([answer]);
		expect(await askField(s.io, fieldOf(recipeFields, 'course'), choices)).toBe('primo');
	});

	it('lists the options with their numbers when there are few', async () => {
		const s = scripted(['1']);
		await askField(s.io, fieldOf(recipeFields, 'course'), choices);
		expect(s.prompts[0]).toContain('1. Primo');
		expect(s.prompts[0]).toContain('2. Dolce');
	});

	it('takes several tools separated by commas, in the typed order', async () => {
		const s = scripted(['2, 1']);
		expect(await askField(s.io, fieldOf(recipeFields, 'tools'), choices)).toEqual([
			'padella',
			'forno'
		]);
	});

	it('refuses an unknown option with the core message, then asks again', async () => {
		const s = scripted(['zzz', 'g']);
		expect(await askField(s.io, fieldOf(lineFields, 'unit'), choices)).toBe('g');
		expect(s.out).toEqual(['"zzz" non è tra le scelte possibili.']);
	});

	it('refuses a part of a label matching several options, naming them', async () => {
		const two: Choices = {
			...choices,
			ingredients: [
				{ id: 'pomodoro', name: 'Pomodoro' },
				{ id: 'pomodorini', name: 'Pomodorini' }
			]
		};
		const s = scripted(['pomodor', 'Pomodoro']);
		expect(await askField(s.io, fieldOf(lineFields, 'ingredient'), two)).toBe('pomodoro');
		expect(s.out).toEqual(['"pomodor" corrisponde a più scelte: Pomodoro, Pomodorini.']);
	});

	it('does not list options above the limit', async () => {
		const many: Choices = {
			...choices,
			ingredients: Array.from({ length: 21 }, (_, i) => ({ id: `i${i}`, name: `Ingr ${i}` }))
		};
		const s = scripted(['Ingr 3']);
		expect(await askField(s.io, fieldOf(lineFields, 'ingredient'), many)).toBe('i3');
		expect(s.prompts[0]).not.toContain('1. Ingr 0');
	});
});

describe('choose what to add', () => {
	it('refuses an answer other than 1 or 2, then starts the ingredient questions with 2', async () => {
		const s = scripted(['x', '2']);
		expect(await askKind(s.io, choices)).toBe('ingredient');
		expect(s.out).toEqual(['"x" non è tra le scelte possibili.']);
	});

	it('takes a recipe with 1', async () => {
		expect(await askKind(scripted(['1']).io, choices)).toBe('recipe');
	});
});

describe('ingredient flow', () => {
	it('asks the ingredient questions in the core order, with their hints', async () => {
		const s = scripted(['Basilico', '1', 'low', 'vegan', 'Erba aromatica.', '3,4', '', '']);
		const draft = await askIngredient(s.io, choices, {});
		expect(s.prompts.map((p) => p.split('\n')[0])).toEqual([
			'Nome?',
			'Categoria?',
			'Costo?',
			'Dieta?',
			'Descrizione?',
			'Mesi di stagione?',
			'Paesi di origine?',
			'Allergeni?'
		]);
		expect(s.prompts[2]).toContain('Il costo relativo.');
		expect(draft).toEqual({
			name: 'Basilico',
			category: 'verdura',
			cost: 'low',
			diet: 'vegan',
			description: 'Erba aromatica.',
			months: [3, 4]
		});
	});

	it('does not ask again the name of a new ingredient of a recipe', async () => {
		const s = scripted(['1', 'low', 'vegan', '', '', '', '']);
		const draft = await askIngredient(s.io, choices, { name: 'Peperoncino' });
		expect(s.prompts[0].split('\n')[0]).toBe('Categoria?');
		expect(draft.name).toBe('Peperoncino');
	});
});

describe('recipe lists and groups', () => {
	// The eleven questions before the lists: title to tools (only the title is required).
	const scalars = ['Sugo semplice', '', 'Veloce.', '2', '5', '', '1', 'primo', '', '', ''];

	it('asks the groups first, and a group of a grouped list cannot be skipped', async () => {
		const s = scripted([
			'n',
			's',
			...scalars,
			'pomodoro',
			'200',
			'g',
			'',
			'n',
			'',
			'Preparazione',
			'Cuocere.',
			's',
			'Cottura',
			'Servire.',
			'n'
		]);
		const recipe = await askRecipe(s.io, choices);
		expect(recipe.lines_grouped).toBe(false);
		expect(recipe.steps_grouped).toBe(true);
		expect(recipe.ingredients).toEqual([{ ingredient: 'pomodoro', quantity: 200, unit: 'g' }]);
		expect(recipe.steps).toEqual([
			{ group: 'Preparazione', text: 'Cuocere.' },
			{ group: 'Cottura', text: 'Servire.' }
		]);
		expect(s.out).toEqual(['Questa risposta è obbligatoria.']);
		expect(s.prompts.filter((p) => p.startsWith('Gruppo?'))).toHaveLength(3);
	});

	it('does not ask the unit of a line without a quantity', async () => {
		const s = scripted(['n', 'n', ...scalars, 'pomodoro', '', '', 'n', 'Cuocere.', 'n']);
		const recipe = await askRecipe(s.io, choices);
		expect(recipe.ingredients).toEqual([{ ingredient: 'pomodoro' }]);
		expect(s.prompts.some((p) => p.startsWith('Unità di misura?'))).toBe(false);
	});

	it('refuses an empty first line, then takes exactly one line', async () => {
		const s = scripted(['n', 'n', ...scalars, '', 'pomodoro', '', '', 'n', 'Cuocere.', 'n']);
		const recipe = await askRecipe(s.io, choices);
		expect(recipe.ingredients).toHaveLength(1);
		expect(s.out).toEqual(['Questa risposta è obbligatoria.']);
	});

	it('offers a new ingredient for a text matching none, and registers it', async () => {
		const s = scripted(['n', 'n', ...scalars, 'Peperoncino', 's', '', '', 'n', 'Cuocere.', 'n']);
		const recipe = await askRecipe(s.io, choices);
		expect(recipe.ingredients).toEqual([{ ingredient: 'peperoncino' }]);
		expect(recipe.new_ingredients).toEqual({ peperoncino: 'Peperoncino' });
	});

	it('asks the line again when the new ingredient is refused', async () => {
		const s = scripted([
			'n',
			'n',
			...scalars,
			'Peperoncino',
			'n',
			'pomodoro',
			'',
			'',
			'n',
			'Cuocere.',
			'n'
		]);
		const recipe = await askRecipe(s.io, choices);
		expect(recipe.ingredients).toEqual([{ ingredient: 'pomodoro' }]);
		expect(recipe.new_ingredients).toEqual({});
	});
});
