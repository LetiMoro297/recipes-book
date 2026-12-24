import { render } from 'svelte/server';
import { expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ params: {} as Record<string, string> }));
vi.mock('cloudflare:workers', () => ({ env: {} }));
vi.mock('$app/state', () => ({ page: state }));
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
vi.mock('$app/forms', () => ({ enhance: () => ({}) }));
const { default: Page } = await import('./+page.svelte');
const { load } = await import('./+page.server.ts');
const { WizardState, wizardKey } =
	await import('../../../../../../lib/add-content/wizard-state.svelte.ts');

const status = (kind: string, step: string, field: string) => {
	try {
		const locals = { user: { canAdd: true } };
		load({ locals, params: { kind, step, entry: '1', field } } as never);
		return 200;
	} catch (e) {
		return (e as { status: number }).status;
	}
};

it('serves the fields of a list of the recipe only', () => {
	expect(status('ricetta', 'ingredients', 'ingredient')).toBe(200);
	expect(status('ricetta', 'ingredients', 'group')).toBe(200);
	expect(status('ricetta', 'steps', 'text')).toBe(200);
	expect(status('ingrediente', 'ingredients', 'ingredient')).toBe(404);
	expect(status('ricetta', 'title', 'ingredient')).toBe(404);
	expect(status('ricetta', 'ingredients', 'nope')).toBe(404);
	expect(status('ricetta', 'steps', 'ingredient')).toBe(404);
});

it('renders an entry screen', () => {
	state.params = { kind: 'ricetta', step: 'ingredients', entry: '2', field: 'quantity' };
	const wizards = {
		recipe: new WizardState('recipe', {} as Storage),
		ingredient: new WizardState('ingredient', {} as Storage)
	};
	const choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };
	const { head, body } = render(Page, {
		props: { data: { choices } } as never,
		context: new Map([[wizardKey, wizards]])
	});
	expect(head).toContain('<title>Quanto? – Ricettario collaborativo</title>');
	expect(body).toContain('Nuova ricetta · Ingrediente 2');
	expect(body).toContain('>Quanto?</h1>');
	expect(body).not.toContain('Domanda');
});
