import { describe, expect, it } from 'vitest';
import type { Choices } from '../../add-content/choices.ts';
import { lineFields, recipeFields } from '../../add-content/fields.ts';
import type { Field } from '../../add-content/fields.ts';
import { askField } from './terminal.ts';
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
