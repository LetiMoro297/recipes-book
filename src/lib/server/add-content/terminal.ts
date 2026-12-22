import { choicesOf } from '../../add-content/choices.ts';
import type { Choices } from '../../add-content/choices.ts';
import { addNewIngredient, draftId, emptyRecipeDraft } from '../../add-content/draft.ts';
import type {
	IngredientDraft,
	LineDraft,
	RecipeDraft,
	StepDraft
} from '../../add-content/draft.ts';
import {
	checkAnswer,
	ingredientFields,
	lineFields,
	parseAnswer,
	recipeFields,
	stepFields
} from '../../add-content/fields.ts';
import type { Field, Option } from '../../add-content/fields.ts';
import { titleCase } from '../../add-content/title-case.ts';
import { formatErrors } from '../content/errors.ts';
import { importContent } from '../content/import.ts';
import type { Db } from '../db/index.ts';
import { save } from './save.ts';
import type { Paths } from './save.ts';
import { readChoices } from './choices.ts';
import { checkAddition } from './check.ts';
import { readExisting } from './existing.ts';
import type { Addition, CheckError, CheckResult, Target } from './check.ts';
import type { Existing } from './existing.ts';
import type { Io } from './terminal-io.ts';

/** Options printed as a numbered list up to this many; above it the person types part of the name. */
const LIST_LIMIT = 20;

const fieldOf = (fields: Field[], key: string) => {
	const field = fields.find((f) => f.key === key);
	if (!field) throw new Error(`no field ${key} in the catalogue`);
	return field;
};

/** The command was stopped before saving (end of input): nothing is written. */
export class Aborted extends Error {
	constructor(message = 'Interrotto: nessun file è stato scritto.') {
		super(message);
	}
}

async function ask(io: Io, prompt: string) {
	const answer = await io.ask(prompt);
	if (answer === null) throw new Aborted();
	return answer;
}

/** One typed choice as the value of an option: a number of the printed list, a value or a label (case-insensitive), or part of a label. `undefined` when none fits. */
function resolveOne(typed: string, options: Option[], numbered: boolean) {
	const n = Number(typed);
	if (numbered && /^\d+$/.test(typed) && n >= 1 && n <= options.length) {
		return String(options[n - 1].value);
	}
	const lower = typed.toLowerCase();
	const exact = options.find(
		(o) => String(o.value).toLowerCase() === lower || o.label.toLowerCase() === lower
	);
	if (exact) return String(exact.value);
	const partial = options.filter((o) => o.label.toLowerCase().includes(lower));
	if (partial.length > 1) {
		return {
			error: `"${typed}" corrisponde a più scelte: ${partial.map((o) => o.label).join(', ')}.`
		};
	}
	if (partial.length === 1) return String(partial[0].value);
}

/**
 * The text with each typed choice replaced by its value. A choice matching none is left as typed, so that the
 * check names it; several matches give an error.
 */
function resolveText(field: Field, text: string, options: Option[], numbered: boolean) {
	if (field.kind !== 'choice' && field.kind !== 'choices') return text;
	const values: string[] = [];
	for (const part of field.kind === 'choices' ? text.split(',') : [text]) {
		const typed = part.trim();
		if (!typed) continue;
		const resolved = resolveOne(typed, options, numbered);
		if (typeof resolved === 'object') return resolved;
		values.push(resolved ?? typed);
	}
	return values.join(',');
}

/** The question and hint of a field, its numbered options when short, and the prompt line. */
function promptOf(field: Field, options: Option[], numbered: boolean) {
	const list = numbered ? options.map((o, i) => `  ${i + 1}. ${o.label}\n`).join('') : '';
	const skip = field.required ? '' : ' (Invio per saltare)';
	return `${field.question}\n${field.hint}${skip}\n${list}> `;
}

/**
 * Asks one field until the answer is valid, and gives its value (`undefined` for a skipped optional field). A wrong
 * answer is reported at once with the core's message. A title is capitalised, and its lower case form offered.
 */
export async function askField(io: Io, field: Field, choices: Choices): Promise<unknown> {
	const options = choicesOf(field, choices);
	const numbered = options.length <= LIST_LIMIT;
	for (;;) {
		const text = await ask(io, promptOf(field, options, numbered));
		const resolved = resolveText(field, text, options, numbered);
		if (typeof resolved === 'object') {
			io.write(resolved.error);
			continue;
		}
		const answer = parseAnswer(field, resolved);
		const error = answer.error ?? checkAnswer(field, answer.value, options);
		if (error) {
			io.write(error);
			continue;
		}
		if (field.key !== 'title') return answer.value;
		const { kept, suggested } = titleCase(answer.value as string);
		if (!suggested) return kept;
		return (await askYesNo(io, `Scrivere «${suggested}» invece di «${kept}»?`)) ? suggested : kept;
	}
}

const kindField: Field = {
	key: 'kind',
	kind: 'choice',
	required: true,
	question: 'Cosa aggiungi?',
	hint: 'Una ricetta, oppure un ingrediente anche da solo.',
	options: [
		{ value: 'recipe', label: 'Ricetta' },
		{ value: 'ingredient', label: 'Ingrediente' }
	]
};

/** Asks whether to add a recipe or an ingredient, until one of the two is chosen. */
export async function askKind(io: Io, choices: Choices): Promise<'recipe' | 'ingredient'> {
	return (await askField(io, kindField, choices)) === 'recipe' ? 'recipe' : 'ingredient';
}

/** Asks the ingredient questions in the core's order; a name already set (a new ingredient of a recipe) is not asked. */
export async function askIngredient(io: Io, choices: Choices, draft: IngredientDraft) {
	for (const field of ingredientFields) {
		if (field.key === 'name' && draft.name !== undefined) continue;
		Object.assign(draft, { [field.key]: await askField(io, field, choices) });
	}
	return draft;
}

/** A yes or no question (`s` or `n`), asked until one of them is typed. */
async function askYesNo(io: Io, question: string) {
	for (;;) {
		const answer = (await ask(io, `${question} (s/n)\n> `)).trim().toLowerCase();
		if (isYes(answer)) return true;
		if (answer === 'n' || answer === 'no') return false;
		io.write('Scrivi s o n.');
	}
}

/** Whether a typed answer is a yes: `s`, `si` or `sì`. */
const isYes = (answer: string) => ['s', 'si', 'sì'].includes(answer.trim().toLowerCase());

/** The ingredient of a line: one of the existing ones. A text matching none may become a new ingredient of the recipe. */
async function askLineIngredient(io: Io, choices: Choices, recipe: RecipeDraft): Promise<string> {
	const field = fieldOf(lineFields, 'ingredient');
	const options = choicesOf(field, choices);
	const numbered = options.length <= LIST_LIMIT;
	for (;;) {
		const typed = (await ask(io, promptOf(field, options, numbered))).trim();
		if (!typed) {
			io.write('Questa risposta è obbligatoria.');
			continue;
		}
		const resolved = resolveOne(typed, options, numbered);
		if (typeof resolved === 'object') {
			io.write(resolved.error);
			continue;
		}
		if (resolved !== undefined) return resolved;
		if (
			!(await askYesNo(io, `"${typed}" non è tra gli ingredienti: crearlo come nuovo ingrediente?`))
		) {
			continue;
		}
		const id = addNewIngredient(recipe, typed);
		if (id) return id;
		io.write('Il nome non dà un id: usa almeno una lettera o una cifra.');
	}
}

/** A group is required: it is asked only in a grouped list, and then all the entries have one. */
const entryField = (field: Field) => (field.key === 'group' ? { ...field, required: true } : field);

/** One ingredient line: its ingredient, then the other fields; `group` only in a grouped list, `unit` only with a quantity. */
async function askLine(io: Io, choices: Choices, recipe: RecipeDraft): Promise<LineDraft> {
	const line: LineDraft = { ingredient: await askLineIngredient(io, choices, recipe) };
	for (const field of lineFields) {
		if (field.key === 'ingredient') continue;
		if (field.key === 'group' && !recipe.lines_grouped) continue;
		if (field.key === 'unit' && line.quantity === undefined) continue;
		Object.assign(line, { [field.key]: await askField(io, entryField(field), choices) });
	}
	return line;
}

/** The lines of the recipe: at least one, then "another?" until no. */
async function askLines(io: Io, choices: Choices, recipe: RecipeDraft): Promise<LineDraft[]> {
	const lines: LineDraft[] = [];
	do {
		lines.push(await askLine(io, choices, recipe));
	} while (await askYesNo(io, 'Un altro ingrediente?'));
	return lines;
}

/** One step: `group` only in a grouped list. */
async function askStep(io: Io, choices: Choices, recipe: RecipeDraft): Promise<StepDraft> {
	const step: StepDraft = {};
	for (const field of stepFields) {
		if (field.key === 'group' && !recipe.steps_grouped) continue;
		Object.assign(step, { [field.key]: await askField(io, entryField(field), choices) });
	}
	return step;
}

/** The steps of the recipe: at least one, then "another?" until no. */
async function askSteps(io: Io, choices: Choices, recipe: RecipeDraft): Promise<StepDraft[]> {
	const steps: StepDraft[] = [];
	do {
		steps.push(await askStep(io, choices, recipe));
	} while (await askYesNo(io, 'Un altro passaggio?'));
	return steps;
}

/**
 * The recipe: the groups of its two lists first, then the fields in the core's order, then the ingredient lines and
 * the steps.
 */
export async function askRecipe(io: Io, choices: Choices): Promise<RecipeDraft> {
	const recipe = emptyRecipeDraft();
	recipe.lines_grouped = await askYesNo(io, 'Gruppi per gli ingredienti?');
	recipe.steps_grouped = await askYesNo(io, 'Gruppi per i passaggi?');
	for (const field of recipeFields) {
		if (field.key === 'ingredients' || field.key === 'steps') continue;
		Object.assign(recipe, { [field.key]: await askField(io, field, choices) });
	}
	recipe.ingredients = await askLines(io, choices, recipe);
	recipe.steps = await askSteps(io, choices, recipe);
	return recipe;
}

/** What the flow reads once: the io, the choices of the database and the existing files. */
export type Context = { io: Io; choices: Choices; existing: Existing };
export type Ok = Extract<CheckResult, { ok: true }>;

const NOTHING_WRITTEN = 'Nulla è stato scritto.';

/** The catalogue field an error names, if it names one. */
function errorField(e: CheckError) {
	if (e.field === undefined) return undefined;
	const fields = e.target.kind === 'recipe' ? recipeFields : ingredientFields;
	return fields.find((f) => f.key === e.field);
}

/** The draft of an error: the recipe, or the ingredient with the id. */
const ownerOf = (addition: Addition, target: Target) =>
	target.kind === 'recipe'
		? addition.recipe
		: addition.ingredients.find((d) => draftId(d) === target.id);

/** Asks again one field of a draft; a list of the recipe is asked whole. */
async function reask({ io, choices }: Context, owner: RecipeDraft | IngredientDraft, field: Field) {
	if ('steps' in owner && field.key === 'ingredients') {
		owner.ingredients = await askLines(io, choices, owner);
	} else if ('steps' in owner && field.key === 'steps') {
		owner.steps = await askSteps(io, choices, owner);
	} else {
		Object.assign(owner, { [field.key]: await askField(io, field, choices) });
	}
}

/**
 * Checks the addition. Its errors are printed and the fields they name are asked again, until it is ok. An error
 * naming no field of the catalogue, or a content error, ends the command with nothing written.
 */
async function checkAndFix(ctx: Context, addition: Addition): Promise<Ok> {
	for (;;) {
		const check = checkAddition(addition, ctx.existing);
		if (check.ok) return check;
		for (const e of check.errors) {
			const line = e.line ? `:${e.line}` : '';
			ctx.io.write(`${e.target.kind}s/${e.target.id}.yaml${line}: ${e.message}`);
		}
		if (check.contentErrors.length) {
			ctx.io.write(formatErrors(check.contentErrors));
			throw new Aborted(NOTHING_WRITTEN);
		}
		// One question per field, even when several errors name it.
		const asks = new Map<string, () => Promise<void>>();
		for (const e of check.errors) {
			const field = errorField(e);
			const owner = ownerOf(addition, e.target);
			if (!field || !owner) throw new Aborted(NOTHING_WRITTEN);
			const key = `${e.target.kind}:${e.target.id}:${field.key}`;
			if (!asks.has(key)) asks.set(key, () => reask(ctx, owner, field));
		}
		for (const again of asks.values()) await again();
	}
}

/**
 * The guided command. The first step imports the content, so the database matches the files: broken content prints
 * its errors and ends the command before any question. Then the addition is asked, checked and saved after the
 * confirmation. Gives the exit code: 0 saved or declined, 1 error or stopped.
 */
export async function runAddContent(io: Io, deps: Deps): Promise<number> {
	const imported = await importContent(deps.db, deps.paths);
	if (!imported.ok) {
		io.error(formatErrors(imported.errors));
		return 1;
	}
	try {
		const ctx: Context = {
			io,
			choices: readChoices(deps.db),
			existing: readExisting(deps.paths.contentPath)
		};
		const kind = await askKind(io, ctx.choices);
		const addition: Addition =
			kind === 'recipe'
				? { recipe: await askRecipe(io, ctx.choices), ingredients: [] }
				: { ingredients: [await askIngredient(io, ctx.choices, {})] };
		return await saveAddition(io, deps, await completeAddition(ctx, addition));
	} catch (e) {
		if (!(e instanceof Aborted)) throw e;
		io.write(e.message);
		return 1;
	}
}

/** The database and the paths the addition is saved with. */
export type Deps = { db: Db; paths: Paths };

/**
 * Prints the files to write (ingredients first, recipe last), then asks for the confirmation. Only a yes saves:
 * any other answer writes nothing. Gives the exit code.
 */
export async function saveAddition(io: Io, { db, paths }: Deps, check: Ok): Promise<number> {
	io.write('Riepilogo dei file da scrivere:');
	for (const file of check.files) io.write(`\n--- ${file.path}\n${file.text}`);
	if (!isYes(await ask(io, 'Salvo? (s/n)\n> '))) {
		io.write('Nulla è stato scritto.');
		return 0;
	}
	const result = await save(check, db, paths);
	if (!result.ok) {
		io.error(result.message);
		if (result.errors) io.error(formatErrors(result.errors));
		return 1;
	}
	for (const saved of result.saved) {
		io.write(
			`Salvato ${saved.path}. La foto, se c'è, va in ${saved.photoFolder} come ${saved.id}.<estensione>.`
		);
	}
	io.write('I file non sono committati: committali tu.');
	return 0;
}

/**
 * Completes an addition: checks it, then asks the new ingredients of the recipe one at a time, in their order,
 * checking the addition after each. Gives the ok check.
 */
export async function completeAddition(ctx: Context, addition: Addition): Promise<Ok> {
	for (;;) {
		const check = await checkAndFix(ctx, addition);
		const [next] = check.pending;
		if (!next) return check;
		addition.ingredients.push(await askIngredient(ctx.io, ctx.choices, { name: next.name }));
	}
}
