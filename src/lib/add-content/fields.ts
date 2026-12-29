import { allergens, costs, countryCodes, diets, noAllergensValue } from '../content-codes.ts';
import { isWebAddress } from '../web-address.ts';
import { recipeMax } from '../recipe-limits.ts';
import {
	allergenLabels,
	costLabels,
	countryName,
	exclusiveChoiceError,
	monthName,
	noAllergensLabel,
	noIdError,
	webAddressError
} from '../labels.ts';
import type { ChoiceSource } from './choices.ts';
import { idFromName } from './id.ts';

/**
 * `text`: one line; `longtext`: free text; `integer`: whole number from `min` (to `max`); `number`: above 0;
 * `choice`: one of the options; `choices`: several of them, no repetition; `list`: entries described by `fields`.
 */
export type Kind = 'text' | 'longtext' | 'integer' | 'number' | 'choice' | 'choices' | 'list';

export type Option = { value: string | number; label: string; plural?: string };

export type Field = {
	key: string;
	question: string;
	hint: string;
	kind: Kind;
	required: boolean;
	min?: number;
	max?: number;
	options?: Option[];
	source?: ChoiceSource;
	fields?: Field[];
	/** A `text` that must be a web address. */
	address?: boolean;
	/** A `text` that must give an id: the name of a list entry. */
	entryName?: boolean;
	/** The option of a `choices` that excludes every other. */
	exclusive?: string;
};

const field = (
	key: string,
	kind: Kind,
	required: boolean,
	question: string,
	hint: string,
	extra: Partial<Field> = {}
): Field => ({ key, question, hint, kind, required, ...extra });

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const dietLabels = { vegan: 'Vegano', vegetarian: 'Vegetariano', none: 'Né vegano né vegetariano' };

export const lineFields: Field[] = [
	field(
		'ingredient',
		'choice',
		true,
		'Quale ingrediente?',
		'Scegli un ingrediente o aggiungine uno nuovo.',
		{ source: 'ingredients' }
	),
	field(
		'quantity',
		'number',
		false,
		'Quanto?',
		'Un numero maggiore di 0, con i decimali (0,5, non 1/2). Lascia vuoto per "q.b.".'
	),
	field(
		'unit',
		'choice',
		false,
		'Unità di misura?',
		'Solo insieme a una quantità. Lascia vuoto per un numero di pezzi.',
		{ source: 'units' }
	),
	field('note', 'text', false, 'Una nota?', 'Breve, ad esempio "tritato" o "a cubetti".'),
	field(
		'group',
		'text',
		false,
		'Gruppo?',
		'La parte della ricetta, ad esempio "Impasto" o "Crema".'
	)
];

export const stepFields: Field[] = [
	field(
		'group',
		'text',
		false,
		'Gruppo?',
		'La fase della ricetta, ad esempio "Preparazione" o "Cottura".'
	),
	field('text', 'longtext', true, 'Cosa si fa?', 'Il testo del passaggio.')
];

export const recipeFields: Field[] = [
	field(
		'title',
		'text',
		true,
		'Titolo?',
		'Deve iniziare con una lettera: i numeri in lettere ("Quattro formaggi").'
	),
	field(
		'index_title',
		'text',
		false,
		'Titolo per lo schedario?',
		'La parte del titolo sotto cui archiviarla, copiata uguale (ad esempio "aglio e olio"). Lascia vuoto per usare il titolo.'
	),
	field('description', 'longtext', true, 'Descrizione?', 'Una breve presentazione del piatto.'),
	field(
		'servings',
		'integer',
		true,
		'Per quante persone?',
		`Un numero intero, da 1 a ${recipeMax.servings}.`,
		{ min: 1, max: recipeMax.servings }
	),
	field(
		'prep_minutes',
		'integer',
		true,
		'Minuti di preparazione?',
		`Un numero intero, da 0 a ${recipeMax.prep_minutes}.`,
		{ min: 0, max: recipeMax.prep_minutes }
	),
	field(
		'cook_minutes',
		'integer',
		false,
		'Minuti di cottura?',
		`Un numero intero, da 0 a ${recipeMax.cook_minutes}. Lascia vuoto se non si cuoce.`,
		{ min: 0, max: recipeMax.cook_minutes }
	),
	field('difficulty', 'integer', true, 'Difficoltà?', 'Da 1 (facile) a 5 (difficile).', {
		min: 1,
		max: 5
	}),
	field('course', 'choice', true, 'Portata?', 'Scegli una portata.', { source: 'courses' }),
	field('source', 'text', false, "Chi l'ha ideata?", 'Una persona, un libro o un sito.'),
	field(
		'link',
		'text',
		false,
		'Link alla ricetta su un altro sito?',
		"L'indirizzo della pagina, che inizia con https:// o http://.",
		{ address: true }
	),
	field('notes', 'longtext', false, 'Note?', 'Altro da sapere, ad esempio come si conserva.'),
	field('tools', 'choices', false, 'Strumenti?', 'Quelli che servono, senza ripetizioni.', {
		source: 'tools'
	}),
	field('ingredients', 'list', true, 'Ingredienti?', "Almeno uno, nell'ordine in cui scriverli.", {
		fields: lineFields
	}),
	field('steps', 'list', true, 'Passaggi?', 'Almeno uno, in ordine.', { fields: stepFields })
];

export const ingredientFields: Field[] = [
	field(
		'name',
		'text',
		true,
		'Nome?',
		'Il nome mostrato nel libro, diverso da quello degli altri ingredienti.'
	),
	field('category', 'choice', true, 'Categoria?', 'Scegli una categoria.', {
		source: 'categories'
	}),
	field('cost', 'choice', true, 'Costo?', 'Il costo relativo.', {
		options: costs.map((c) => ({ value: c, label: costLabels[c] }))
	}),
	field('diet', 'choice', true, 'Dieta?', 'Vegano, vegetariano o nessuno dei due.', {
		options: diets.map((d) => ({ value: d, label: dietLabels[d] }))
	}),
	field('description', 'longtext', false, 'Descrizione?', "Una breve nota sull'ingrediente."),
	field(
		'months',
		'choices',
		false,
		'Mesi di stagione?',
		"Lascia vuoto se è disponibile tutto l'anno.",
		{
			options: Array.from({ length: 12 }, (_, i) => ({
				value: i + 1,
				label: capital(monthName(i + 1))
			}))
		}
	),
	field(
		'origin',
		'choices',
		false,
		'Paesi di origine?',
		"Nell'ordine in cui mostrarli, senza ripetizioni.",
		{ options: countryCodes.map((c) => ({ value: c, label: countryName(c) })) }
	),
	field(
		'allergens',
		'choices',
		true,
		'Allergeni?',
		`Quelli contenuti, senza ripetizioni, oppure "${noAllergensLabel}".`,
		{
			options: [
				{ value: noAllergensValue, label: noAllergensLabel },
				...allergens.map((a) => ({ value: a, label: allergenLabels[a] }))
			],
			exclusive: noAllergensValue
		}
	)
];

/** The picks of a `choices` after one more: the `exclusive` one and the others replace each other. */
export const addPick = (picks: string[], picked: string, exclusive?: string) =>
	picked === exclusive ? [picked] : [...picks.filter((p) => p !== exclusive), picked];

export type Answer = { value: unknown; error?: undefined } | { value?: undefined; error: string };

const numberError = (f: Field) =>
	f.kind === 'number'
		? 'Scrivi un numero maggiore di 0, con il punto o la virgola (0,5, non 1/2).'
		: f.max !== undefined
			? `Scrivi un numero intero da ${f.min} a ${f.max}.`
			: `Scrivi un numero intero, almeno ${f.min}.`;

/** The value of what the person typed, or an Italian error. A blank optional answer is `undefined`. */
export function parseAnswer(f: Field, text: string): Answer {
	const t = text.trim();
	let value: unknown;
	if (!t) value = undefined;
	else if (f.kind === 'integer') value = /^[-+]?\d+$/.test(t) ? Number(t) : NaN;
	else if (f.kind === 'number')
		value = /^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(t) ? Number(t.replace(',', '.')) : NaN;
	else if (f.kind === 'choices') {
		const parts = t
			.split(',')
			.map((p) => p.trim())
			.filter(Boolean);
		value = f.options?.every((o) => typeof o.value === 'number') ? parts.map(Number) : parts;
	} else if (f.kind === 'choice' && f.options?.every((o) => typeof o.value === 'number'))
		value = Number(t);
	else value = t;
	const error = checkAnswer(f, value);
	return error ? { error } : { value };
}

/**
 * The immediate Italian error of a value: a missing required value, a number out of its range, a choice not
 * among `options` (the field's own, or those given for a field with a source). Nothing else: the check decides.
 */
export function checkAnswer(f: Field, value: unknown, options = f.options): string | undefined {
	const blank = value === undefined || value === '' || (Array.isArray(value) && !value.length);
	if (blank) return f.required ? 'Questa risposta è obbligatoria.' : undefined;
	if (f.kind === 'integer' || f.kind === 'number') {
		const n = value as number;
		const ok =
			typeof n === 'number' &&
			Number.isFinite(n) &&
			(f.kind === 'number'
				? n > 0
				: Number.isInteger(n) && n >= (f.min ?? -Infinity) && n <= (f.max ?? Infinity));
		return ok ? undefined : numberError(f);
	}
	if (f.entryName && !idFromName(value as string)) return noIdError;
	if (f.address && !(typeof value === 'string' && isWebAddress(value))) return webAddressError;
	if (options && (f.kind === 'choice' || f.kind === 'choices')) {
		const values = options.map((o) => o.value);
		const bad = [value].flat().find((v) => !values.includes(v as string | number));
		if (bad !== undefined) return `"${bad}" non è tra le scelte possibili.`;
	}
	const chosen = [value].flat();
	if (f.exclusive && chosen.includes(f.exclusive) && chosen.some((v) => v !== f.exclusive))
		return exclusiveChoiceError(options!.find((o) => o.value === f.exclusive)!.label);
}
