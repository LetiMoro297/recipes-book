import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Choices } from './choices.ts';
import { flowOf, screenById } from './flow.ts';
import type { Draft, FlowKind } from './flow.ts';
import type { PageError } from './page-error.ts';
import { progress } from './wizard.ts';

vi.mock('$app/forms', () => ({ enhance: () => ({}) }));
const { default: FieldScreen } = await import('./FieldScreen.svelte');
const { default: SummaryScreen } = await import('./SummaryScreen.svelte');
const { screenComponents } = await import('./screens.ts');

const noChoices: Choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };
const courses = {
	...noChoices,
	courses: [
		{ id: 'primo', name: 'Primo' },
		{ id: 'dolce', name: 'Dolce' }
	]
};
const clean = (html: string) =>
	html.replace(/<!--.*?-->/g, '').replace(/ ?class="svelte-\w+"/g, '');
const props = (kind: FlowKind, id: string, draft: Draft = {}, choices = noChoices) => {
	const flow = flowOf(kind);
	const screen = screenById(flow, id)!;
	return { screen, flow, draft, choices, progress: progress(flow, screen), onleave: () => {} };
};
const field = (kind: FlowKind, id: string, draft?: Draft, choices?: Choices, extra = {}) =>
	clean(render(FieldScreen, { props: { ...props(kind, id, draft, choices), ...extra } }).body);
const summary = (kind: FlowKind, draft: Draft, choices = noChoices, errors?: PageError[]) =>
	clean(
		render(SummaryScreen, { props: { ...props(kind, 'riepilogo', draft, choices), errors } }).body
	);
const buttons = (html: string) =>
	[...html.matchAll(/<(?:button|a)[^>]*>([^<]*)<\/(?:button|a)>/g)].map((m) => m[1]);
const options = (html: string) =>
	[...html.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]]);

describe('field screen', () => {
	it('shows a text question with its hint, progress and buttons', () => {
		const html = field('recipe', 'title');
		expect(html.match(/<h1[^>]*>([^<]*)</g)).toEqual(['<h1 id="question">Titolo?<']);
		expect(html).toContain('Deve iniziare con una lettera');
		expect(html).toMatch(/<input id="answer" type="text"/);
		expect(html).toContain('Domanda 1 di 11');
		expect(html).toMatch(/<progress value="1" max="11">/);
		expect(buttons(html)).toEqual(['Precedente', 'Avanti']);
		expect(html).toContain('href="/aggiungi"');
	});

	it('offers to skip a blank optional answer', () => {
		expect(buttons(field('recipe', 'cook_minutes'))).toEqual(['Precedente', 'Salta']);
		expect(buttons(field('recipe', 'cook_minutes', { cook_minutes: 20 }))).toEqual([
			'Precedente',
			'Avanti'
		]);
	});

	it('uses a text input with a numeric keyboard for numbers', () => {
		for (const id of ['servings', 'prep_minutes'])
			expect(field('recipe', id)).toMatch(/<input id="answer" type="text" inputmode="numeric"/);
		expect(field('recipe', 'description')).toContain('<textarea');
	});

	it('offers the options of a choice', () => {
		const html = field('recipe', 'course', {}, courses);
		expect(html.match(/<select/g)).toHaveLength(1);
		expect(options(html)).toEqual([
			['primo', 'Primo'],
			['dolce', 'Dolce']
		]);
	});

	it('lists several choices in order with the rest to pick', () => {
		const html = field('ingredient', 'origin', { origin: ['IT', 'FR'] });
		const picked = [...html.matchAll(/<li>\s*([^<]*?)\s*<button[^>]*aria-label="([^"]*)"/g)];
		expect(picked.map((m) => [m[1], m[2]])).toEqual([
			['Italia', 'Togli Italia'],
			['Francia', 'Togli Francia']
		]);
		const rest = options(html).map((o) => o[0]);
		expect(rest).not.toContain('IT');
		expect(rest).not.toContain('FR');
		expect(rest).toContain('DE');
		expect(rest.length).toBe(1 + 249 - 2);
	});

	it('says there is no option to choose', () => {
		const html = field('ingredient', 'category');
		expect(html).toContain('Nessuna scelta disponibile.');
		expect(html).not.toContain('<option');
	});

	it('shows the error of a touched wrong answer', () => {
		const html = field('recipe', 'servings', {}, noChoices, { input: 'abc', touched: true });
		expect(html).toMatch(
			/<p id="answer-error"[^>]*role="alert">Scrivi un numero intero, almeno 1\.</
		);
		expect(html).toContain('aria-invalid="true"');
		expect(html).toContain('aria-describedby="hint answer-error"');
		const fresh = field('recipe', 'servings', {}, noChoices, { input: 'abc' });
		expect(fresh).not.toContain('role="alert"');
		expect(fresh).not.toContain('aria-invalid');
	});
});

describe('summary screen', () => {
	const choices = { ...noChoices, categories: [{ id: 'verdura', name: 'Verdura' }] };
	const aglio = { name: 'Aglio', category: 'verdura', cost: 'low', diet: 'vegan' };

	it('lists the answers with links to edit them', () => {
		const html = summary('ingredient', aglio, choices);
		expect(html).toContain('Verdura');
		expect(html).toContain('Costo basso');
		const edits = [...html.matchAll(/<a href="([^"]*)">Modifica</g)].map((m) => m[1]);
		expect(edits).toHaveLength(8);
		expect(edits[0]).toBe('/aggiungi/ingrediente/name');
	});

	it('has the save form for an ingredient only', () => {
		const html = summary('ingredient', aglio, choices);
		expect(html).toMatch(/<form method="POST" action="\?\/save"/);
		expect(html).toContain('name="draft"');
		expect(html).toContain('&quot;name&quot;:&quot;Aglio&quot;');
		expect(html).toContain("Salva l'ingrediente");
		const recipe = summary('recipe', {});
		expect(recipe).not.toContain('<form');
		expect(recipe).not.toContain('Salva');
		expect(recipe).toContain('Ingredienti e passaggi non si possono ancora aggiungere');
	});

	it('shows the errors, with a link to the screen that fixes them', () => {
		const html = summary('ingredient', aglio, choices, [
			{ field: 'name', message: 'L\'id "zenzero" esiste già: scegli un altro nome.' },
			{ message: 'Errore generale.' }
		]);
		expect(html).toContain('role="alert"');
		expect(html).toContain('L\'id "zenzero" esiste già');
		expect([...html.matchAll(/<a href="([^"]*)">Correggi</g)].map((m) => m[1])).toEqual([
			'/aggiungi/ingrediente/name'
		]);
		expect(summary('ingredient', aglio, choices)).not.toContain('role="alert"');
	});
});

it('has one component per screen type', () => {
	expect(Object.keys(screenComponents).sort()).toEqual(['field', 'summary']);
});
