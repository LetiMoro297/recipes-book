import { isMap, isNode, isScalar, isSeq, LineCounter, parseDocument } from 'yaml';
import type { ContentError } from './errors.ts';

/** The file being read and where its errors go. */
export type Ctx = { path: string; lc: LineCounter; errors: ContentError[] };

/** A value of a file: its YAML node, the line to report and the name used in messages. */
export type Field = { name: string; node: unknown; line: number; optional: boolean };

const lineOf = (ctx: Ctx, node: unknown, fallback: number) =>
	isNode(node) && node.range ? ctx.lc.linePos(node.range[0]).line : fallback;

/** Reports `<field name> <message>` on the field's line. Always returns undefined. */
export function bad(ctx: Ctx, f: Field, message: string): undefined {
	ctx.errors.push({ path: ctx.path, line: f.line, message: `${f.name} ${message}` });
}

/** Parses YAML 1.2; syntax errors and repeated keys go to `errors`. */
export function parse(path: string, text: string, errors: ContentError[]) {
	const lc = new LineCounter();
	const doc = parseDocument(text, { lineCounter: lc, version: '1.2' });
	for (const e of doc.errors) {
		const message = e.message.split('\n')[0].replace(/ at line \d+, column \d+:?$/, '');
		errors.push({ path, line: e.linePos?.[0].line, message });
	}
	if (doc.errors.length) return;
	if (!doc.contents) return void errors.push({ path, message: 'the file is empty' });
	const ctx: Ctx = { path, lc, errors };
	const root: Field = {
		name: 'the file',
		node: doc.contents,
		line: lineOf(ctx, doc.contents, 1),
		optional: false
	};
	return { ctx, root };
}

const isEmpty = (node: unknown) => node === null || (isScalar(node) && node.value === null);

function describe(node: unknown) {
	if (isMap(node)) return 'a mapping';
	if (isSeq(node)) return 'a list';
	const v = isScalar(node) ? node.value : undefined;
	return typeof v === 'string' ? 'a text' : typeof v === 'number' ? 'a number' : 'a boolean';
}

function empty(ctx: Ctx, f: Field, expected: string) {
	return bad(
		ctx,
		f,
		f.optional ? 'is empty: remove the field or give it a value' : `must be ${expected}`
	);
}

/** A non-empty text, trimmed. */
export function text(ctx: Ctx, f?: Field) {
	if (!f) return;
	const v = isScalar(f.node) ? f.node.value : undefined;
	if (typeof v === 'string') return v.trim() || empty(ctx, f, 'a text, not empty');
	if (isEmpty(f.node)) return empty(ctx, f, 'a text, not empty');
	const hint = isMap(f.node)
		? ": a ': ' inside a text makes YAML read a mapping, put the text in quotes"
		: isSeq(f.node)
			? ''
			: ': put it in quotes';
	return bad(ctx, f, `must be a text, not ${describe(f.node)}${hint}`);
}

/** A whole number between `min` and `max`. */
export function int(ctx: Ctx, f: Field | undefined, min: number, max = Infinity) {
	if (!f) return;
	const v = isScalar(f.node) ? f.node.value : undefined;
	if (typeof v === 'number' && Number.isInteger(v)) {
		if (v >= min && v <= max) return v;
		const range = max === Infinity ? `at least ${min}` : `between ${min} and ${max}`;
		return bad(ctx, f, `must be ${range}, got ${v}`);
	}
	if (isEmpty(f.node)) return empty(ctx, f, 'a whole number');
	return bad(ctx, f, `must be a whole number, not ${typeof v === 'number' ? v : describe(f.node)}`);
}

/** A finite number greater than 0 (decimals allowed). */
export function positive(ctx: Ctx, f?: Field) {
	if (!f) return;
	const v = isScalar(f.node) ? f.node.value : undefined;
	if (typeof v === 'number') {
		if (Number.isFinite(v) && v > 0) return v;
		return bad(ctx, f, `must be a finite number greater than 0, got ${v}`);
	}
	if (isEmpty(f.node)) return empty(ctx, f, 'a number');
	return bad(ctx, f, `must be a number, not ${describe(f.node)} (write 0.5, not 1/2)`);
}

/** A text that is one of `values`. */
export function oneOf<T extends string>(ctx: Ctx, f: Field | undefined, values: readonly T[]) {
	const v = text(ctx, f);
	if (v === undefined || !f) return;
	if ((values as readonly string[]).includes(v)) return v as T;
	return bad(ctx, f, `must be one of ${values.join(', ')}, got '${v}'`);
}

/** A text that is in `ids` (not checked when the list `ids` comes from is broken). */
export function ref(ctx: Ctx, f: Field | undefined, ids: Set<string> | undefined, where: string) {
	const v = text(ctx, f);
	if (v === undefined || !f) return;
	if (!ids || ids.has(v)) return v;
	return bad(ctx, f, `has unknown id '${v}': the valid ids are in ${where}`);
}

/** The fields of a mapping. Reports unknown fields and missing required ones (`spec`: name → required). */
export function fields<K extends string>(ctx: Ctx, f: Field, spec: Record<K, boolean>) {
	const names = Object.keys(spec).join(', ');
	if (!isMap(f.node)) {
		return bad(ctx, f, `must be a mapping of fields (${names}), not ${describe(f.node)}`);
	}
	const out: Partial<Record<K, Field>> = {};
	const first = f.node.items[0] && lineOf(ctx, f.node.items[0].key, f.line);
	for (const pair of f.node.items) {
		const key = String(isScalar(pair.key) ? pair.key.value : pair.key);
		const line = lineOf(ctx, pair.key, f.line);
		if (Object.hasOwn(spec, key)) {
			out[key as K] = { name: key, node: pair.value, line, optional: !spec[key as K] };
		} else {
			ctx.errors.push({
				path: ctx.path,
				line,
				message: `unknown field '${key}' (fields: ${names})`
			});
		}
	}
	for (const [key, required] of Object.entries(spec)) {
		if (required && !out[key as K]) {
			ctx.errors.push({
				path: ctx.path,
				line: first ?? f.line,
				message: `missing required field '${key}'`
			});
		}
	}
	return out;
}

/** The entries of a list, as fields with their own line. An empty list is an error. */
export function items(ctx: Ctx, f?: Field) {
	if (!f) return;
	if (!isSeq(f.node)) {
		if (isEmpty(f.node)) return void empty(ctx, f, 'a list');
		return void bad(ctx, f, `must be a list, not ${describe(f.node)}`);
	}
	if (!f.node.items.length) {
		return void bad(
			ctx,
			f,
			f.optional
				? 'is empty: remove the field or list at least one entry'
				: 'needs at least one entry'
		);
	}
	return f.node.items.map((node): Field => ({
		name: `${f.name} entry`,
		node,
		line: lineOf(ctx, node, f.line),
		optional: false
	}));
}

/** Reads every entry; the second occurrence of a value is an error on its own line. */
export function unique<T>(
	ctx: Ctx,
	entries: Field[] | undefined,
	read: (ctx: Ctx, f: Field) => T | undefined
) {
	const seen = new Map<T, number>();
	for (const f of entries ?? []) {
		const v = read(ctx, f);
		if (v === undefined) continue;
		if (seen.has(v)) bad(ctx, f, `repeats '${v}' of line ${seen.get(v)}`);
		else seen.set(v, f.line);
	}
	return [...seen.keys()];
}
