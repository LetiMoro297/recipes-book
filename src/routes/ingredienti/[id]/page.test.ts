import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Page from './+page.svelte';

type Data = Parameters<typeof render<typeof Page>>[1] extends
	{ props: { data: infer D } } | undefined
	? D
	: never;
type Ingredient = Data['ingredient'];

const aglio: Ingredient = {
	id: 'aglio',
	name: 'Aglio',
	categoryId: 'verdura',
	categoryName: 'Verdura e ortaggi',
	cost: 'low',
	diet: 'vegan',
	description: null,
	photo: null,
	months: [],
	origin: [],
	allergens: [],
	noAllergens: false,
	version: 1,
	deleted: false,
	recipes: []
};

const html = (changes: Partial<Ingredient> = {}, canEdit = false, isOwner = false) => {
	const { body, head } = render(Page, {
		props: { data: { ingredient: { ...aglio, ...changes }, canEdit, isOwner } }
	});
	return { body, head };
};
/** The body without comments and without the scoping classes of Svelte. */
const body = (changes?: Partial<Ingredient>) =>
	html(changes)
		.body.replace(/<!--.*?-->/g, '')
		.replace(/ ?svelte-\w+/g, '')
		.replace(/class=" +/g, 'class="')
		.replace(/ class=""/g, '');
/** The visible texts, in order, of the elements matching `pattern` (the first group). */
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]);
const emphasised = (text: string) => text.match(/class="on">€/g)?.length ?? 0;

describe('ingredient page', () => {
	it('shows every part in order', () => {
		const text = body({
			photo: 'aglio.jpg',
			description: 'Bulbo aromatico.',
			months: [6],
			origin: ['IT'],
			allergens: ['milk'],
			recipes: [{ id: 'zuppa', title: 'Zuppa' }]
		});
		const parts = [
			'<img',
			'Verdura e ortaggi',
			'<h1>',
			'Bulbo aromatico.',
			'Costo basso',
			'<ol',
			'Origine',
			'Allergeni',
			'<details'
		];
		const positions = parts.map((p) => text.indexOf(p));
		expect(positions.every((p) => p >= 0)).toBe(true);
		expect(positions).toEqual([...positions].sort((a, b) => a - b));
		expect(text.match(/<h1/g)).toHaveLength(1);
	});

	it('sets the title from the name', () => {
		expect(html().head).toContain('Aglio – Ricettario collaborativo');
	});

	it('shows the photo, or a hidden placeholder without it', () => {
		expect(body({ photo: 'aglio.png' })).toMatch(
			/<img src="\/foto\/ingredienti\/aglio" alt="Aglio"/
		);
		const text = body();
		expect(text).not.toContain('<img');
		expect(text).toMatch(/<svg[^>]*aria-hidden="true"/);
		expect(text).not.toMatch(/https?:\/\//);
	});

	it('shows the diet badge and the data-diet accent', () => {
		expect(body()).toMatch(/data-diet="vegan"[\s\S]*>Vegano</);
		const vegetarian = body({ diet: 'vegetarian' });
		expect(vegetarian).toContain('data-diet="vegetarian"');
		expect(vegetarian).toContain('>Vegetariano<');
		expect(vegetarian).not.toContain('Vegano');
		const none = body({ diet: 'none' });
		expect(none).toContain('data-diet="none"');
		expect(none).not.toMatch(/Vegan|Vegetarian/);
		expect(none).toContain('Verdura e ortaggi');
	});

	it('shows the description only when there is one', () => {
		expect(body({ description: 'Bulbo aromatico.' })).toMatch(/<\/h1>\s*<p>Bulbo aromatico\.<\/p>/);
		expect(body()).not.toMatch(/<\/h1>\s*<p>/);
	});

	it('emphasises as many euro signs as the cost level', () => {
		for (const [cost, level, label] of [
			['low', 1, 'Costo basso'],
			['medium', 2, 'Costo medio'],
			['high', 3, 'Costo alto']
		] as const) {
			const text = body({ cost });
			expect(emphasised(text), cost).toBe(level);
			expect(text.match(/€/g), cost).toHaveLength(3);
			expect(text).toContain(label);
		}
	});

	it('shows the season strip with accessible names', () => {
		const text = body({ months: [8, 6, 7] });
		const cells = all(text.match(/<ol[\s\S]*?<\/ol>/)![0], /<li[^>]*>(.*?)<\/li>/g);
		expect(cells).toHaveLength(12);
		expect(all(text, /<span aria-hidden="true">(.)<\/span>/g).join('')).toBe('GFMAMGLASOND');
		expect(all(text, /class="sr-only[^"]*">([^<]*)</g)).toEqual([
			'Costo basso',
			...'gennaio febbraio marzo aprile maggio'.split(' '),
			'giugno (di stagione)',
			'luglio (di stagione)',
			'agosto (di stagione)',
			...'settembre ottobre novembre dicembre'.split(' ')
		]);
		expect(text).not.toContain("Tutto l'anno");
	});

	it('highlights all 12 months without months, like with all twelve', () => {
		const text = body();
		expect(all(text, /class="sr-only[^"]*">([^<]*)</g).slice(1)).toEqual(
			[
				...'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split(
					' '
				)
			].map((m) => `${m} (di stagione)`)
		);
		expect(text).not.toContain("Tutto l'anno");
		expect(body({ months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] })).toBe(text);
	});

	it('shows the origin with Italy first and "e altri" after three', () => {
		const text = body({ origin: ['ES', 'IT'] });
		expect(text.indexOf('Italia')).toBeLessThan(text.indexOf('Spagna'));
		expect(text).toContain('🇮🇹');
		expect(text).not.toContain('e altri');
		const many = body({ origin: ['FR', 'ES', 'DE', 'IT', 'PT'] });
		const list = many.match(/Origine<\/span>\s*<ul>[\s\S]*?<\/ul>/)![0];
		expect(all(list, /<li>(?:<span[^>]*>[^<]*<\/span> )?([^<]*)<\/li>/g)).toEqual([
			'Italia',
			'Francia',
			'Spagna',
			'e altri'
		]);
	});

	it('hides the origin when there is none', () => {
		expect(body()).not.toContain('Origine');
	});

	it('always says what is known of the allergens', () => {
		const line = (value: string) => new RegExp(`Allergeni</span>\\s*<ul>\\s*<li>${value}</li>`);
		expect(body()).toMatch(line('non indicato'));
		expect(body({ noAllergens: true })).toMatch(line('Nessuno'));
	});

	it('lists the allergens in the EU order', () => {
		const text = body({ allergens: ['milk', 'gluten', 'eggs'] });
		expect(all(text, /<li>([^<]*)<\/li>/g)).toEqual(['Glutine', 'Uova', 'Latte']);
	});

	it('lists the recipes in a closed details, or says there are none', () => {
		const text = body({
			recipes: [
				{ id: 'aglio-olio', title: 'Pasta aglio e olio' },
				{ id: 'zuppa', title: 'Zuppa' }
			]
		});
		expect(text).toMatch(/<details>/);
		expect(text).toContain('<summary>Ricette con questo ingrediente (2)</summary>');
		expect(all(text, /<a href="(\/ricette\/[^"]*)">/g)).toEqual([
			'/ricette/aglio-olio',
			'/ricette/zuppa'
		]);
		const none = body();
		expect(none).toContain('Nessuna ricetta usa ancora questo ingrediente.');
		expect(none).not.toMatch(/<details|\/ricette\//);
	});

	it('links to its edit only for who can edit', () => {
		const link = /<a class="edit" href="\/modifica\/ingrediente\/aglio\/riepilogo">Modifica<\/a>/;
		const clean = html({}, true).body.replace(/ ?svelte-\w+/g, '');
		expect(clean).toMatch(link);
		expect(body()).not.toContain('Modifica');
	});

	it('offers the deletion, with its confirmation, only to the owner, at the end', () => {
		const owner = html({}, false, true).body;
		expect(owner.indexOf('Elimina')).toBeGreaterThan(owner.indexOf('Nessuna ricetta'));
		expect(owner).toContain('Eliminare «Aglio»?');
		expect(owner).toContain('Non si può annullare.');
		expect(owner).toContain("Sì, elimina l'ingrediente");
		expect(owner).toContain('Annulla');
		expect(owner).toContain('action="?/delete"');
		expect(html({}, true).body).not.toContain('Elimina');
	});

	it('warns in the confirmation of the recipes that use it', () => {
		const recipe = (id: string) => ({ id, title: id });
		const one = html({ recipes: [recipe('a')] }, false, true).body;
		expect(one).toContain('Attenzione: 1 ricetta usa questo ingrediente e risulterà incompleta.');
		expect(one).not.toContain('Non si può annullare.');
		expect(html({ recipes: [recipe('a'), recipe('b')] }, false, true).body).toContain(
			'Attenzione: 2 ricette usano questo ingrediente e risulteranno incomplete.'
		);
	});

	it('shows of a deleted one only the red screen with its name', () => {
		const { body } = html({ deleted: true, photo: 'aglio.jpg' }, true, true);
		expect(body).toContain('Ingrediente mancante!');
		expect(body).toContain('Aglio');
		expect(body).toContain('gone');
		for (const part of ['<img', 'Costo', 'Allergeni', 'Modifica', 'Elimina', 'Ricette', '<ol'])
			expect(body).not.toContain(part);
	});

	it('shows names as text', () => {
		const text = body({ name: 'Sale & <pepe>', description: '<b>forte</b>' });
		expect(text).toContain('Sale &amp; &lt;pepe>');
		expect(text).toContain('&lt;b>forte&lt;/b>');
		expect(text).not.toContain('<pepe>');
		expect(text).not.toContain('<b>');
	});
});
