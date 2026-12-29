import { choicesOf } from './choices.ts';
import type { Choices } from './choices.ts';
import { checkAnswer, parseAnswer } from './fields.ts';
import type { Answer, Field, Option } from './fields.ts';
import { createdFields, setCreatedValue } from './created.ts';
import { entryScreen, newIngredientsId } from './flow.ts';
import type { Draft, EntryScreen, FieldScreen, Flow, Screen } from './flow.ts';
import {
	answersOf,
	entriesOf,
	entryFieldsOf,
	entryProblem,
	groupedKey,
	ingredientName,
	isGrouped,
	isMissingIngredient,
	isNewIngredient,
	listFieldOf,
	pendingOf,
	registerIngredient,
	resolveIngredient,
	setEntryValue,
	setGrouped
} from './lists.ts';
import type { Entry, ListKey } from './lists.ts';
import { formatQuantity, unitText } from '../recipe-view.ts';
import { textLimitError } from './limits.ts';
import { pruneNewEntries } from './new-entries.ts';
import { titleCase } from './title-case.ts';
import {
	chooseAnswerError,
	editIngredientLabel,
	editRecipeLabel,
	groupsQuestions,
	newIngredientLabel,
	newIngredientsQuestion,
	newRecipeLabel,
	noLabel,
	skippedAnswer,
	summaryTitle,
	yesLabel
} from '../labels.ts';

/** What an input holds: the typed text, or the values chosen in order. */
export type Input = string | string[];

/** The input showing a draft value. */
export const toInput = (field: Field, value: unknown): Input =>
	field.kind === 'choices'
		? Array.isArray(value)
			? value.map(String)
			: []
		: value === undefined
			? ''
			: String(value);

/** The draft value of an input, or the core's Italian error. `options` are those of the field or its source. */
export function readAnswer(field: Field, input: Input, options: Option[]): Answer {
	if (typeof input === 'string') {
		const tooLong = textLimitError(input);
		if (tooLong) return { error: tooLong };
		const answer = parseAnswer(field, input);
		if (answer.error || field.kind !== 'choice' || !field.source) return answer;
		const error = checkAnswer(field, answer.value, options);
		return error ? { error } : answer;
	}
	const numeric = options.length > 0 && options.every((o) => typeof o.value === 'number');
	const value = numeric ? input.map(Number) : input;
	const error = checkAnswer(field, value, options);
	return error ? { error } : { value: value.length ? value : undefined };
}

const isIngredient = (screen: FieldScreen): screen is EntryScreen =>
	!!screen.entry && screen.field.key === 'ingredient';

/** The ingredient the line of an ingredient screen has, unless it asks it anew: a deleted one it may keep. */
export function heldIngredient(screen: FieldScreen, draft: Draft) {
	if (!screen.entry || screen.entry.list === newIngredientsId) return;
	const line = entriesOf(draft, screen.entry.list)[screen.entry.number - 1];
	return line?.anew ? undefined : line?.ingredient;
}

/** The draft value of a screen's input: `readAnswer`, or for a line's ingredient the id of the typed name. */
export function readInput(
	screen: FieldScreen,
	input: Input,
	choices: Choices,
	draft: Draft = {}
): Answer {
	const tooLong = typeof input === 'string' && textLimitError(input);
	if (tooLong) return { error: tooLong };
	if (!isIngredient(screen) || typeof input !== 'string')
		return readAnswer(screen.field, input, choicesOf(screen.field, choices));
	const parsed = parseAnswer(screen.field, input);
	if (parsed.error) return parsed;
	const resolved = resolveIngredient(input, choices, heldIngredient(screen, draft));
	return resolved.error === undefined ? { value: resolved.value } : { error: resolved.error };
}

/** The input a screen opens with: the draft's or the entry's value; a line's ingredient by its name. */
export function inputOf(screen: FieldScreen, draft: Draft, choices: Choices): Input {
	if (!screen.entry) return toInput(screen.field, draft[screen.field.key]);
	const { list, number } = screen.entry;
	const value =
		list === newIngredientsId
			? answersOf(draft, pendingOf(draft, choices)[number - 1]?.id ?? '')[screen.field.key]
			: entriesOf(draft, list)[number - 1]?.[screen.field.key];
	return isIngredient(screen) && typeof value === 'string'
		? ingredientName(value, draft, choices)
		: toInput(screen.field, value);
}

/** A new draft with `key` set, or removed when `value` is undefined. */
export function commit(draft: Draft, field: Field, value: unknown): Draft {
	const { [field.key]: _old, ...rest } = draft; // eslint-disable-line @typescript-eslint/no-unused-vars
	return value === undefined ? rest : { ...rest, [field.key]: value };
}

/**
 * Leaves a field screen. `next`: a wrong input keeps the draft and gives the error. `back`: a valid input is
 * committed, a wrong one dropped; never refused. An entry's value goes to its entry; a new ingredient is registered.
 * A title is stored with its first letter capitalised. The new list entries that the answers no longer use are dropped.
 */
export function submit(
	screen: FieldScreen,
	draft: Draft,
	input: Input,
	choices: Choices,
	direction: 'next' | 'back'
): { draft: Draft; error?: string } {
	const left = leave(screen, draft, input, choices, direction);
	// A refused "next" keeps the screen, with the entries still to be used.
	return left.error === undefined ? { draft: pruneNewEntries(left.draft) } : left;
}

function leave(
	screen: FieldScreen,
	draft: Draft,
	input: Input,
	choices: Choices,
	direction: 'next' | 'back'
): { draft: Draft; error?: string } {
	const answer = readInput(screen, input, choices, draft);
	if (answer.error !== undefined)
		return direction === 'next' ? { draft, error: answer.error } : { draft };
	if (!screen.entry) {
		const value =
			screen.field.key === 'title' ? titleCase(answer.value as string).kept : answer.value;
		return { draft: commit(draft, screen.field, value) };
	}
	const { list, number } = screen.entry;
	if (list === newIngredientsId) {
		const id = pendingOf(draft, choices)[number - 1]?.id;
		return { draft: id ? setCreatedValue(draft, id, screen.field.key, answer.value) : draft };
	}
	const name = isIngredient(screen)
		? resolveIngredient(input as string, choices, heldIngredient(screen, draft)).name
		: undefined;
	const registered = name ? registerIngredient(draft, name) : draft;
	const anew = !!name && !!choices.kept?.some((c) => c.id === answer.value);
	return {
		draft: setEntryValue(registered, list, number, screen.field.key, answer.value, anew) ?? draft
	};
}

/** Leaves a groups screen: `next` needs an answer; a changed answer goes through `setGrouped`. */
export function submitGroups(
	list: ListKey,
	draft: Draft,
	answer: 'yes' | 'no' | undefined,
	direction: 'next' | 'back'
): { draft: Draft; error?: string } {
	if (!answer) return direction === 'next' ? { draft, error: chooseAnswerError } : { draft };
	const grouped = answer === 'yes';
	return { draft: draft[groupedKey[list]] === grouped ? draft : setGrouped(draft, list, grouped) };
}

/** The answer written in Italian: option labels, the value, or a dash when skipped. */
function answerText(field: Field, value: unknown, choices: Choices) {
	if (value === undefined) return skippedAnswer;
	const options = choicesOf(field, choices);
	const label = (v: unknown) => options.find((o) => o.value === v)?.label ?? String(v);
	return [value].flat().map(label).join(', ');
}

/** An entry as the recipe page writes it: quantity as typed, unit, ingredient and note; a step's text. */
function entryText(list: ListKey, e: Entry, draft: Draft, choices: Choices) {
	if (list === 'steps') return String(e.text ?? '');
	const quantity = typeof e.quantity === 'number' ? e.quantity : undefined;
	const unit = choices.units.find((u) => u.id === e.unit);
	const name = typeof e.ingredient === 'string' ? ingredientName(e.ingredient, draft, choices) : '';
	const text = [
		quantity !== undefined && formatQuantity(quantity),
		quantity !== undefined &&
			unit &&
			unitText({ name: unit.name, plural: unit.plural ?? null }, quantity),
		name
	]
		.filter(Boolean)
		.join(' ');
	return e.note ? `${text}, ${e.note}` : text;
}

export type EntryRow = {
	number: number;
	group?: string;
	text: string;
	isNew: boolean;
	/** A line whose ingredient is deleted. */
	missing?: boolean;
	/** The entry's first screen. */
	screen: EntryScreen;
	/** The first field missing or wrong, with its screen. */
	problem?: { question: string; screen: EntryScreen };
};

/** The entries of a list as the list screen and the summary show them. */
export function entryRows(list: ListKey, draft: Draft, choices: Choices): EntryRow[] {
	const listField = listFieldOf(list);
	const grouped = isGrouped(draft, list);
	const newIngredients = (draft.new_ingredients ?? {}) as Record<string, string>;
	return entriesOf(draft, list).map((e, i) => {
		const number = i + 1;
		const fields = entryFieldsOf(listField, e, grouped);
		const problem = entryProblem(listField, e, grouped, choices, newIngredients);
		return {
			number,
			...(grouped && typeof e.group === 'string' && { group: e.group }),
			text: entryText(list, e, draft, choices),
			isNew: list === 'ingredients' && isNewIngredient(e.ingredient, draft, choices),
			...(list === 'ingredients' &&
				isMissingIngredient(e.ingredient, draft, choices) && { missing: true }),
			screen: entryScreen(list, number, fields[0].key, draft)!,
			...(problem && {
				problem: {
					question: problem.field.question,
					screen: entryScreen(list, number, problem.field.key, draft)!
				}
			})
		};
	});
}

/** One item per question screen, in flow order: a row with its answer, or a list with its entries. */
export type SummaryRow =
	| { screen: Screen; label: string; text: string; entries?: undefined }
	| { screen: Screen; label: string; entries: EntryRow[]; text?: undefined };

/** The new ingredients to create, as the summary shows them: the name, then the answers in words. */
const createdRows = (draft: Draft, choices: Choices): EntryRow[] =>
	pendingOf(draft, choices).map(({ id, name }, i) => {
		const answers = answersOf(draft, id);
		const words = createdFields.flatMap((f) =>
			answers[f.key] === undefined ? [] : [answerText(f, answers[f.key], choices)]
		);
		return {
			number: i + 1,
			text: words.length ? `${name}: ${words.join(', ')}` : name,
			isNew: false,
			screen: entryScreen(newIngredientsId, i + 1, createdFields[0].key, draft)!
		};
	});

export const summaryRows = (flow: Flow, draft: Draft, choices: Choices) =>
	flow.screens.flatMap((screen): SummaryRow[] => {
		switch (screen.type) {
			case 'field':
				return [
					{
						screen,
						label: screen.field.question,
						text: answerText(screen.field, draft[screen.field.key], choices)
					}
				];
			case 'groups': {
				const value = draft[screen.id];
				const text = value === undefined ? skippedAnswer : value ? yesLabel : noLabel;
				return [{ screen, label: groupsQuestions[screen.list], text }];
			}
			case 'list':
				return [
					{
						screen,
						label: screen.field.question,
						entries: entryRows(screen.field.key as ListKey, draft, choices)
					}
				];
			case 'create':
				return [{ screen, label: newIngredientsQuestion, entries: createdRows(draft, choices) }];
			case 'summary':
				return [];
		}
	});

/** The line above the heading of every screen of a flow. */
export const flowLabel = (flow: Flow) =>
	flow.kind === 'recipe'
		? flow.editing
			? editRecipeLabel
			: newRecipeLabel
		: flow.editing
			? editIngredientLabel
			: newIngredientLabel;

/** The question of a screen, for the page title. */
export const screenTitle = (screen: Screen) =>
	screen.type === 'groups'
		? groupsQuestions[screen.list]
		: screen.type === 'summary'
			? summaryTitle
			: screen.type === 'create'
				? newIngredientsQuestion
				: screen.field.question;

/** The position of a screen among the question screens (all but the summary), and their count. */
export function progress(flow: Flow, screen: Screen) {
	const questions = flow.screens.filter((s) => s.type !== 'summary');
	return { index: questions.findIndex((s) => s.id === screen.id) + 1, total: questions.length };
}
