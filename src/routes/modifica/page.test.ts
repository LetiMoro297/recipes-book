import { render } from 'svelte/server';
import { beforeEach, expect, it, vi } from 'vitest';
import type { StoredItem } from '../../lib/add-content/wizard-state.svelte.ts';
import { outcome } from '../../lib/server/access/test-support.ts';
import { recipeWith, testDb, validContent } from '../../lib/server/content/test-support.ts';
import { writeContent } from '../../lib/server/content/write.ts';

const state = vi.hoisted(() => ({
	params: {} as Record<string, string>,
	db: undefined as unknown
}));
vi.mock('cloudflare:workers', () => ({ env: {} }));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => state.db }));
vi.mock('$app/state', () => ({ page: state }));
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
vi.mock('$app/forms', () => ({ enhance: () => ({}) }));
const { load: layoutLoad } = await import('./[kind=addKind]/[id]/+layout.server.ts');
const { load: redirectLoad } = await import('./[kind=addKind]/[id]/+page.server.ts');
const { load: stepLoad } = await import('./[kind=addKind]/[id]/[step]/+page.server.ts');
const { load: entryLoad } =
	await import('./[kind=addKind]/[id]/[step]/[entry=entryNumber]/[field]/+page.server.ts');
const { default: StepPage } = await import('./[kind=addKind]/[id]/[step]/+page.svelte');
const { default: EntryPage } =
	await import('./[kind=addKind]/[id]/[step]/[entry=entryNumber]/[field]/+page.svelte');
const { EditState, editContext } = await import('../../lib/add-content/wizard-state.svelte.ts');

const { db } = await testDb();
beforeEach(async () => {
	state.db = db;
	await writeContent(
		db,
		validContent({
			recipes: {
				torta: recipeWith(
					'title: Torta',
					'servings: 4',
					'cook_minutes: 30',
					'tools: [padella, forno]',
					'ingredients:\n  - {ingredient: pomodoro, quantity: 2, unit: g, note: maturi, group: Base}'
				)
			}
		})
	);
});

const locals = { user: { canEdit: true } };
const item = (id: string, kind = 'ricetta') =>
	outcome(() => layoutLoad({ locals, params: { kind, id } } as never));

it('answers the addresses of an edit', async () => {
	const parent = () => layoutLoad({ locals, params: { kind: 'ricetta', id: 'torta' } } as never);
	expect(await outcome(() => redirectLoad({ locals, parent } as never))).toMatchObject({
		status: 307,
		location: '/modifica/ricetta/torta/riepilogo'
	});
	expect(await item('torta')).toMatchObject({ item: { id: 'torta', version: 1 } });
	expect(await item('nope')).toMatchObject({ status: 404 });
	expect(await item('nope', 'ingrediente')).toMatchObject({ status: 404 });
	const step = (name: string) =>
		outcome(() => stepLoad({ locals, params: { kind: 'ricetta', step: name } } as never));
	for (const name of ['title', 'riepilogo', 'new_ingredients'])
		expect(await step(name), name).toBeUndefined();
	expect(await step('nope')).toMatchObject({ status: 404 });
	const entry = (list: string, field: string) =>
		outcome(() => entryLoad({ locals, params: { kind: 'ricetta', step: list, field } } as never));
	expect(await entry('ingredients', 'quantity')).toBeUndefined();
	expect(await entry('new_ingredients', 'cost')).toBeUndefined();
	expect(await entry('title', 'text')).toMatchObject({ status: 404 });
});

it('renders the screens filled with the recipe', async () => {
	const data = (await item('torta')) as { item: StoredItem; choices: never };
	const show = (Page: typeof StepPage | typeof EntryPage, params: Record<string, string>) => {
		state.params = params;
		return render(Page as typeof StepPage, {
			props: { data, form: null } as never,
			context: new Map([[editContext, new EditState('recipe', data.item, {} as Storage)]])
		}).body.replace(/<!--.*?-->/g, '');
	};
	const summary = show(StepPage, { step: 'riepilogo' });
	expect(summary).toMatch(/<p class="kind[^>]*>Modifica ricetta<\/p>/);
	const text = summary.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
	for (const part of [
		'Titolo? Torta Modifica',
		'Titolo per lo schedario? — Modifica',
		'Per quante persone? 4 Modifica',
		'Minuti di cottura? 30 Modifica',
		'Strumenti? Padella, Forno Modifica',
		'gli ingredienti in gruppi? Sì Modifica',
		'Base 2 g Pomodoro, maturi',
		'i passaggi in gruppi? No Modifica',
		'Cuocere'
	])
		expect(text).toContain(part);
	const servings = show(StepPage, { step: 'servings' });
	expect(servings).toContain('>Per quante persone?</h1>');
	expect(servings).not.toContain('Domanda');
	const quantity = show(EntryPage, { step: 'ingredients', entry: '1', field: 'quantity' });
	expect(quantity).toContain('Modifica ricetta · Ingrediente 1');
	expect(quantity).toMatch(/<input id="answer"[^>]*value="2"/);
});

it('answers the addresses of the edit of an ingredient', async () => {
	const kind = 'ingrediente';
	const parent = () => layoutLoad({ locals, params: { kind, id: 'pomodoro' } } as never);
	expect(await outcome(() => redirectLoad({ locals, parent } as never))).toMatchObject({
		status: 307,
		location: '/modifica/ingrediente/pomodoro/riepilogo'
	});
	const status = async (load: typeof stepLoad | typeof entryLoad, params: object) =>
		outcome(() => load({ locals, params: { kind, ...params } } as never));
	expect(await status(stepLoad, { step: 'name' })).toBeUndefined();
	for (const step of ['title', 'new_ingredients'])
		expect(await status(stepLoad, { step }), step).toMatchObject({ status: 404 });
	expect(await status(entryLoad, { step: 'name', field: 'text' })).toMatchObject({ status: 404 });
});

it('renders the screens filled with the ingredient', async () => {
	const data = (await item('pomodoro', 'ingrediente')) as { item: StoredItem; choices: never };
	const edit = new EditState('ingredient', data.item, {} as Storage);
	const show = (step: string) => {
		state.params = { step };
		return render(StepPage, {
			props: { data, form: null } as never,
			context: new Map([[editContext, edit]])
		}).body.replace(/<!--.*?-->/g, '');
	};
	const summary = show('riepilogo');
	expect(summary).toMatch(/<p class="kind[^>]*>Modifica ingrediente<\/p>/);
	expect(summary).toContain('href="/modifica/ingrediente/pomodoro/cost"');
	expect(summary).not.toContain('/aggiungi/');
	expect(summary).toContain('Salva le modifiche');
	const name = show('name');
	expect(name).toMatch(/<input[^>]*value="Pomodoro"/);
	expect(name).not.toContain('Domanda');
});
