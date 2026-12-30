import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Card } from '../../lib/server/catalog.ts';

// On the server the hash is never known: the URL has none.
const state = vi.hoisted(() => ({ url: new URL('http://localhost/schedario') }));
vi.mock('$app/state', () => ({ page: state }));
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
const { default: Page } = await import('./+page.svelte');

const card = (id: string, title: string, changes: Partial<Card> = {}): Card => ({
	id,
	title,
	indexTitle: null,
	diet: 'vegan',
	photo: null,
	courseName: 'Primo',
	prepMinutes: 5,
	cookMinutes: null,
	difficulty: 1,
	tools: [],
	allergens: [],
	unstatedAllergens: [],
	missingIngredients: [],
	ingredients: [],
	...changes
});

/** The rendered page without comments and without the scoping classes of Svelte. */
const view = (cards: Card[]) => {
	const { body, head } = render(Page, { props: { data: { cards, ingredients: [] } } });
	return {
		head,
		body: body
			.replace(/<!--.*?-->/g, '')
			.replace(/ ?svelte-\w+/g, '')
			.replace(/class=" +/g, 'class="')
			.replace(/ class=""/g, '')
	};
};
const letters = (body: string) =>
	[...body.matchAll(/class="divider"[^>]*><span>([A-Z])</g)].map((m) => m[1]);
/** The ids of the tabs after each divider that has any. */
const filed = (body: string) =>
	Object.fromEntries(
		body
			.split('class="divider"')
			.slice(1)
			.map((part) => [
				part.match(/<span>([A-Z])</)![1],
				[...part.matchAll(/href="\/schedario#([^"]+)"/g)].map((m) => m[1])
			])
			.filter(([, ids]) => ids.length)
	);

const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

describe('card index page', () => {
	it('marks the tab of a recipe with a missing ingredient only', () => {
		const { body } = view([
			card('arancini', 'Arancini'),
			{ ...card('pane', 'Pane'), missingIngredients: ['Sale'] }
		]);
		const tabs = [...body.matchAll(/<a href="\/schedario#[^>]*>/g)].map((m) => m[0]);
		expect(tabs.map((a) => a.includes('data-missing'))).toEqual([false, true]);
	});

	it('has the title and one hidden h1', () => {
		const { head, body } = view([]);
		expect(head).toContain('<title>Schedario – Ricettario collaborativo</title>');
		expect(body.match(/<h1/g)).toHaveLength(1);
		expect(body).toContain('<h1 class="sr-only">Schedario</h1>');
		expect(body).not.toMatch(/←|Scheda ricetta/);
	});

	it('shows the 26 dividers in order and no link with an empty database', () => {
		const { body } = view([]);
		expect(letters(body)).toEqual(alphabet);
		expect(body).not.toMatch(/href="\/(schedario#|ricette\/)/);
	});

	it('keeps the empty letters', () => {
		const { body } = view([card('arancini', 'Arancini'), card('pane', 'Pane')]);
		expect(letters(body)).toEqual(alphabet);
		expect(filed(body)).toEqual({ A: ['arancini'], P: ['pane'] });
	});

	it('gives each divider its position: A 0, N 13/25, Z 1, equal steps', () => {
		const { body } = view([]);
		const positions = [...body.matchAll(/class="divider"[^>]*style="--p: ([^"]+)"/g)].map((m) =>
			Number(m[1])
		);
		expect(positions).toHaveLength(26);
		expect(positions[0]).toBe(0);
		expect(positions[13]).toBeCloseTo(13 / 25);
		expect(positions[25]).toBe(1);
		positions.slice(1).forEach((p, i) => expect(p - positions[i]).toBeCloseTo(1 / 25));
	});

	it('files the tabs under their letter, in index-key order', () => {
		const { body } = view([
			card('pane', 'Pane'),
			card('spaghetti-aglio-olio', 'Spaghetti aglio e olio', { indexTitle: 'aglio e olio' }),
			card('pasta-aglio-olio', 'Pasta aglio e olio', { indexTitle: 'aglio e olio' }),
			card('acini', 'Àcini di pepe'),
			card('eclair', 'Éclair al caffè')
		]);
		expect(filed(body)).toEqual({
			A: ['acini', 'pasta-aglio-olio', 'spaghetti-aglio-olio'],
			E: ['eclair'],
			P: ['pane']
		});
	});

	it('shows the full title with the index part in bold, coloured by diet', () => {
		const { body } = view([
			card('pasta-aglio-olio', 'Pasta aglio e olio', { indexTitle: 'aglio e olio' }),
			card('risotto', 'Risotto alla milanese', { diet: 'vegetarian' }),
			card('torta', 'Torta di mele della nonna', { indexTitle: 'mele', diet: 'none' })
		]);
		expect(body).toContain(
			'<a href="/schedario#pasta-aglio-olio" data-diet="vegan">Pasta <strong>aglio e olio</strong></a>'
		);
		expect(body).toContain(
			'<a href="/schedario#risotto" data-diet="vegetarian"><strong>Risotto alla milanese</strong></a>'
		);
		expect(body).toContain(
			'<a href="/schedario#torta" data-diet="none">Torta di <strong>mele</strong> della nonna</a>'
		);
		expect(body).not.toMatch(/<a [^>]*style=/);
	});

	it('shows the titles as text', () => {
		const { body } = view([card('pane', 'Pane & <burro>')]);
		expect(body).toContain('<strong>Pane &amp; &lt;burro></strong>');
		expect(body).not.toContain('<burro>');
	});

	it('renders the box with no open card', () => {
		const { body } = view([card('pane', 'Pane')]);
		expect(body).toContain('href="/schedario#pane"');
		expect(body).not.toMatch(/<dialog|card-title/);
	});

	it('shows the card named by the hash as a dialog labelled by its title', () => {
		state.url = new URL('http://localhost/schedario#pane');
		try {
			const { body } = view([card('pane', 'Pane'), card('torta', 'Torta')]);
			expect(body).toMatch(
				/<dialog aria-labelledby="card-title"[^>]*>\s*<div class="card-slot"[^>]*>\s*<article class="card"/
			);
			expect(body).toContain('<h2 id="card-title">Pane</h2>');
			expect(body).not.toContain('<h2 id="card-title">Torta</h2>');
			// The ingredient card is opened by a click only.
			expect(body).not.toContain('ingredient-card');
		} finally {
			state.url = new URL('http://localhost/schedario');
		}
	});

	it('the card dialog repeats the back button, with no target', () => {
		const source = readFileSync('src/routes/schedario/+page.svelte', 'utf8');
		const dialog = source.match(/<dialog[\s\S]*?<\/dialog>/)?.[0] ?? '';
		expect(dialog).toContain('<BackButton />');
	});
});
