import { choicesOf } from '../../add-content/choices.ts';
import type { Choices } from '../../add-content/choices.ts';
import { checkAnswer, parseAnswer } from '../../add-content/fields.ts';
import type { Field, Option } from '../../add-content/fields.ts';
import type { Io } from './terminal-io.ts';

/** Options printed as a numbered list up to this many; above it the person types part of the name. */
const LIST_LIMIT = 20;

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
 * answer is reported at once with the core's message.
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
		return answer.value;
	}
}
