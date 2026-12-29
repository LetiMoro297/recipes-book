import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Choices } from './choices.ts';
import { entryScreen, flowOf, screenById } from './flow.ts';
import type { Draft, FlowKind } from './flow.ts';
import type { PageError } from './page-error.ts';
import type { PhotoStatus } from './photos.ts';
import { progress } from './wizard.ts';

vi.mock('$app/forms', () => ({ enhance: () => ({}) }));
const { default: FieldScreen } = await import('./FieldScreen.svelte');
const { default: SummaryScreen } = await import('./SummaryScreen.svelte');
const { default: GroupsScreen } = await import('./GroupsScreen.svelte');
const { default: CreateScreen } = await import('./CreateScreen.svelte');
const { default: ListScreen } = await import('./ListScreen.svelte');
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
	html
		.replace(/<!--.*?-->/g, '')
		.replace(/ ?svelte-\w+/g, '')
		.replace(/ class=""/g, '');
const props = (kind: FlowKind, id: string, draft: Draft = {}, choices = noChoices) => {
	const flow = flowOf(kind, draft);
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
		expect(html).toContain('Domanda 1 di 16');
		expect(html).toMatch(/<progress value="1" max="16">/);
		expect(buttons(html)).toEqual(['Precedente', 'Avanti']);
		expect(html).toContain('href="/aggiungi"');
	});

	it('offers no title choice before "Avanti"', () => {
		const html = field('recipe', 'title', { title: 'Torta Sacher' });
		expect(buttons(html)).toEqual(['Precedente', 'Avanti']);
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

	it('states the range of the limited numbers in their hints', () => {
		for (const [id, hint] of [
			['servings', 'Un numero intero, da 1 a 30.'],
			['prep_minutes', 'Un numero intero, da 0 a 2880.'],
			['cook_minutes', 'Un numero intero, da 0 a 2880. Lascia vuoto se non si cuoce.']
		])
			expect(field('recipe', id)).toContain(`>${hint}<`);
	});

	it('offers the options of a choice', () => {
		const html = field('recipe', 'course', {}, courses);
		expect(html.match(/<select/g)).toHaveLength(1);
		expect(options(html)).toEqual([
			['primo', 'Primo'],
			['dolce', 'Dolce'],
			['+', 'Altro…']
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

	it('offers only "Altro…" on an empty list', () => {
		expect(options(field('ingredient', 'category'))).toEqual([['+', 'Altro…']]);
	});

	it('offers "Altro…" on the list questions only', () => {
		for (const html of [field('recipe', 'course'), field('ingredient', 'category')])
			expect(options(html).at(-1)).toEqual(['+', 'Altro…']);
		expect(options(field('recipe', 'tools')).at(-1)).toEqual(['+', 'Altro…']);
		for (const id of ['cost', 'allergens']) expect(field('ingredient', id)).not.toContain('Altro…');
	});

	it('shows the error of a touched wrong answer', () => {
		const html = field('recipe', 'servings', {}, noChoices, { input: 'abc', touched: true });
		expect(html).toMatch(
			/<p id="answer-error"[^>]*role="alert">Scrivi un numero intero da 1 a 30\.</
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
	const aglio = {
		name: 'Aglio',
		category: 'verdura',
		cost: 'low',
		diet: 'vegan',
		allergens: ['none']
	};

	it('lists the answers with links to edit them', () => {
		const html = summary('ingredient', aglio, choices);
		expect(html).toContain('Verdura');
		expect(html).toMatch(/Allergeni\?[\s\S]*?Nessuno/);
		expect(html).toContain('Costo basso');
		const edits = [...html.matchAll(/<a href="([^"]*)">Modifica</g)].map((m) => m[1]);
		expect(edits).toHaveLength(8);
		expect(edits[0]).toBe('/aggiungi/ingrediente/name');
	});

	it('has the save form for the ingredient and for the recipe', () => {
		const html = summary('ingredient', aglio, choices);
		expect(html).toMatch(/<form method="POST" action="\?\/save"/);
		expect(html).toContain('name="draft"');
		expect(html).toContain('&quot;name&quot;:&quot;Aglio&quot;');
		expect(html).toContain("Salva l'ingrediente");
		const recipe = summary('recipe', {});
		expect(recipe).toContain('action="?/save"');
		expect(recipe).toContain('Salva la ricetta');
		expect(recipe).not.toContain('non è ancora disponibile');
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

describe('lists in the summary', () => {
	const choices: Choices = {
		...noChoices,
		categories: [{ id: 'verdura', name: 'Verdura' }],
		units: [{ id: 'g', name: 'g' }],
		ingredients: [{ id: 'farina', name: 'Farina' }]
	};
	const edits = (html: string) =>
		[...html.matchAll(/<a href="([^"]*)">Modifica</g)].map((m) => m[1]);

	const recipe: Draft = {
		lines_grouped: false,
		ingredients: [
			{ ingredient: 'farina', quantity: 200, unit: 'g' },
			{ ingredient: 'peperoncino' }
		],
		new_ingredients: { peperoncino: 'Peperoncino' },
		ingredient_drafts: {
			peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] }
		},
		steps_grouped: true,
		steps: [{ group: 'Impasto', text: 'Mescola.' }]
	};

	it('shows the entries and the new ingredients, with a link per list', () => {
		const html = summary('recipe', recipe, choices);
		expect(html).toContain('<dt>Ingredienti?</dt>');
		expect(html).toContain('<dt>Passaggi?</dt>');
		expect(html).toMatch(/200 g Farina\s*<\/span>/);
		expect(html).toMatch(/Peperoncino\s*<span class="mark">Nuovo<\/span>/);
		expect(html).toMatch(/<span class="group">Impasto<\/span>\s*Mescola\./);
		expect(edits(html)).toEqual(
			expect.arrayContaining([
				'/aggiungi/ricetta/ingredients',
				'/aggiungi/ricetta/steps',
				'/aggiungi/ricetta/new_ingredients'
			])
		);
		expect(html).toContain('<dt>Ingredienti nuovi da creare?</dt>');
		expect(html).toContain('Peperoncino: Verdura, Costo basso, Vegano');
	});

	it('has one link per section and none per entry', () => {
		for (const [kind, path, draft, count] of [
			['recipe', 'ricetta', recipe, 17],
			['ingredient', 'ingrediente', {}, 8]
		] as const) {
			const links = edits(summary(kind, draft, choices));
			expect(links).toHaveLength(count);
			expect(new Set(links).size).toBe(count);
			for (const link of links) expect(link).toMatch(new RegExp(`^/aggiungi/${path}/[a-z_]+$`));
		}
	});

	it('shows a dash for an empty list', () => {
		const html = summary('recipe', {}, choices);
		expect(html).toMatch(
			/<dt>Ingredienti\?<\/dt> <dd><span class="answer">—<\/span> <a href="\/aggiungi\/ricetta\/ingredients">/
		);
		expect(html).toMatch(
			/<dt>Passaggi\?<\/dt> <dd><span class="answer">—<\/span> <a href="\/aggiungi\/ricetta\/steps">/
		);
		expect(html).not.toContain('Ingredienti nuovi');
	});

	it('links an error of a list to its screen', () => {
		const html = summary('recipe', {}, choices, [{ field: 'ingredients', message: 'Manca.' }]);
		expect([...html.matchAll(/<a href="([^"]*)">Correggi</g)].map((m) => m[1])).toEqual([
			'/aggiungi/ricetta/ingredients'
		]);
	});
});

it('has one component per screen type', () => {
	expect(Object.keys(screenComponents).sort()).toEqual([
		'create',
		'field',
		'groups',
		'list',
		'summary'
	]);
});

describe('groups screen', () => {
	const groups = (id: string, draft: Draft = {}, extra = {}) =>
		clean(render(GroupsScreen, { props: { ...props('recipe', id, draft), ...extra } }).body);

	it('asks the question with nothing checked', () => {
		const html = groups('lines_grouped');
		expect(html).toContain('<h1 id="question">Vuoi dividere gli ingredienti in gruppi?</h1>');
		expect(html).toContain(
			'Ad esempio "Impasto" e "Crema". Se scegli sì, ogni ingrediente avrà un gruppo.'
		);
		expect(html.match(/type="radio"/g)).toHaveLength(2);
		expect(html).toMatch(/value="yes"[^>]*\/>Sì/);
		expect(html).toMatch(/value="no"[^>]*\/>No/);
		expect(html).not.toContain('checked');
		expect(html).toContain('Domanda 13 di 16');
		expect(buttons(html)).toEqual(['Precedente', 'Avanti']);
		const steps = groups('steps_grouped');
		expect(steps).toContain('Vuoi dividere i passaggi in gruppi?');
		expect(steps).toContain('Domanda 15 di 16');
	});

	it('checks a stored answer and shows the error', () => {
		expect(groups('steps_grouped', { steps_grouped: false })).toMatch(
			/checked[^>]*value="no"|value="no"[^>]*checked/
		);
		const html = groups('lines_grouped', {}, { touched: true });
		expect(html).toMatch(/role="alert">Scegli una risposta\.</);
	});
});

describe('list screen', () => {
	const choices: Choices = {
		...noChoices,
		units: [
			{ id: 'g', name: 'g' },
			{ id: 'spicchio', name: 'spicchio', plural: 'spicchi' }
		],
		ingredients: [
			{ id: 'farina', name: 'Farina' },
			{ id: 'aglio', name: 'Aglio' },
			{ id: 'uova', name: 'Uova' }
		]
	};
	const listHtml = (id: string, draft: Draft = {}, extra = {}) =>
		clean(render(ListScreen, { props: { ...props('recipe', id, draft, choices), ...extra } }).body);
	const items = (html: string) => [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
	const text = (item: string) => item.match(/<span class="text">([^<]*)</)![1];

	it('shows the lines with their actions', () => {
		const html = listHtml('ingredients', {
			ingredients: [
				{ ingredient: 'farina', quantity: 200, unit: 'g', note: 'setacciata' },
				{ ingredient: 'aglio', quantity: 2, unit: 'spicchio' },
				{ ingredient: 'uova', quantity: 0.5 },
				{ ingredient: 'sale' }
			],
			new_ingredients: { sale: 'Sale' }
		});
		expect(html).toContain('<h1 id="question">Ingredienti?</h1>');
		const lines = items(html);
		expect(lines.map(text)).toEqual([
			'200 g Farina, setacciata',
			'2 spicchi Aglio',
			'0,5 Uova',
			'Sale'
		]);
		expect(lines.map((l) => l.includes('Nuovo'))).toEqual([false, false, false, true]);
		for (const l of lines)
			expect(buttons(l)).toEqual(expect.arrayContaining(['Modifica', 'Su', 'Giù', 'Togli']));
		expect(html).toContain(
			'<a class="add" href="/aggiungi/ricetta/ingredients/5/ingredient">Aggiungi un ingrediente</a>'
		);
		expect(buttons(html).slice(-2)).toEqual(['Precedente', 'Avanti']);
	});

	it('says an empty list is empty', () => {
		const lines = listHtml('ingredients');
		expect(lines).toContain('Nessun ingrediente ancora.');
		expect(lines).not.toContain('<ol');
		expect(lines).toContain('href="/aggiungi/ricetta/ingredients/1/ingredient"');
		const steps = listHtml('steps');
		expect(steps).toContain('Nessun passaggio ancora.');
		expect(steps).toContain('href="/aggiungi/ricetta/steps/1/text"');
	});

	it('shows the groups of grouped steps', () => {
		const html = listHtml('steps', {
			steps_grouped: true,
			steps: [
				{ group: 'Impasto', text: 'Mescola.' },
				{ group: 'Cottura', text: 'Inforna.' }
			]
		});
		expect(items(html).map((i) => [i.match(/class="group">([^<]*)/)![1], text(i)])).toEqual([
			['Impasto', 'Mescola.'],
			['Cottura', 'Inforna.']
		]);
		expect(html).toContain('href="/aggiungi/ricetta/steps/3/group"');
	});

	it('disables the ends and confirms a removal', () => {
		const draft = { steps: [{ text: 'a' }, { text: 'b' }, { text: 'c' }] };
		const disabled = (item: string) =>
			[...item.matchAll(/<button[^>]*disabled[^>]*>([^<]*)</g)].map((m) => m[1]);
		const plain = items(listHtml('steps', draft));
		expect(plain.map(disabled)).toEqual([['Su'], [], ['Giù']]);
		const waiting = items(listHtml('steps', draft, { confirming: 2 }));
		expect(buttons(waiting[1])).toEqual(['Modifica', 'Su', 'Giù', 'Sì, togli', 'Annulla']);
		expect(waiting[0]).toBe(plain[0]);
		expect(waiting[2]).toBe(plain[2]);
	});

	it('marks an incomplete entry', () => {
		const html = listHtml('ingredients', {
			lines_grouped: true,
			ingredients: [{ ingredient: 'farina' }]
		});
		expect(html).toContain('Da completare: Gruppo?');
		expect(html).toContain('<a href="/aggiungi/ricetta/ingredients/1/group">Completa</a>');
		expect(buttons(html).at(-1)).toBe('Avanti');
	});
});

describe('created ingredients', () => {
	const choices: Choices = {
		...noChoices,
		categories: [{ id: 'verdura', name: 'Verdura' }]
	};
	const lines = {
		ingredients: [{ ingredient: 'peperoncino' }, { ingredient: 'zenzero' }],
		new_ingredients: { peperoncino: 'Peperoncino', zenzero: 'Zenzero' }
	};
	const described = { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] };
	const hub = (draft: Draft, extra = {}) => {
		const flow = flowOf('recipe', draft);
		const screen = screenById(flow, 'new_ingredients')!;
		return clean(
			render(CreateScreen, {
				props: {
					screen,
					flow,
					draft,
					choices,
					progress: progress(flow, screen),
					onleave: () => {},
					...extra
				}
			}).body
		);
	};

	it('lists the pending ingredients, the first not described as the main action', () => {
		const html = hub({ ...lines, ingredient_drafts: { peperoncino: described } });
		expect(html).toContain('<h1 id="question">Ingredienti nuovi da creare?</h1>');
		expect(html).toContain('Fatto');
		expect(html).toContain('Da completare: Categoria?');
		expect(html).toMatch(
			/href="\/aggiungi\/ricetta\/new_ingredients\/1\/category"[^>]*>\s*Modifica\s*<\/a>/
		);
		expect(html).toMatch(
			/href="\/aggiungi\/ricetta\/new_ingredients\/2\/category"[^>]*>\s*Crea\s*<\/a>/
		);
		expect(html).toMatch(
			/class="action primary"\s+href="\/aggiungi\/ricetta\/new_ingredients\/2\/category"/
		);
		expect(html).toContain('Domanda 17 di 17');
		expect(buttons(html).map((b) => b.trim())).toEqual([
			'Modifica',
			'Crea',
			'Precedente',
			'Avanti'
		]);
	});

	it('refuses Avanti while one is not described', () => {
		const html = hub(
			{ ...lines, ingredient_drafts: { peperoncino: described } },
			{ touched: true }
		);
		expect(html).toMatch(/role="alert">Completa gli ingredienti segnati\.</);
		const done = hub(
			{ ...lines, ingredient_drafts: { peperoncino: described, zenzero: described } },
			{ touched: true }
		);
		expect(done).not.toContain('role="alert"');
		expect(done.match(/>Fatto</g)).toHaveLength(2);
	});

	it('names the ingredient on its entry screens, without progress', () => {
		const draft = { ...lines, ingredient_drafts: { peperoncino: described } };
		const flow = flowOf('recipe', draft);
		const screen = entryScreen('new_ingredients', 1, 'cost', draft)!;
		const html = clean(
			render(FieldScreen, { props: { screen, flow, draft, choices, onleave: () => {} } }).body
		);
		expect(html).toMatch(/<p class="entry">\s*Ingrediente nuovo: Peperoncino\s*<\/p>/);
		expect(html).toContain('<h1 id="question">Costo?</h1>');
		expect(html).not.toContain('Domanda');
	});

	it('links the errors of a refused recipe to the screens that fix them', () => {
		const draft = {
			title: 'Torta al limone',
			ingredients: [
				{ ingredient: 'farina', quantity: 1, unit: 'g' },
				{ ingredient: 'peperoncino' }
			],
			new_ingredients: { peperoncino: 'Peperoncino' },
			ingredient_drafts: { peperoncino: described }
		};
		const flow = flowOf('recipe', draft);
		const html = clean(
			render(SummaryScreen, {
				props: {
					screen: screenById(flow, 'riepilogo')!,
					flow,
					draft,
					choices,
					onleave: () => {},
					errors: [
						{
							field: 'ingredients',
							entry: { number: 2, field: 'unit' },
							message: 'Ingrediente 2: x.'
						},
						{
							field: 'new_ingredients',
							entry: { number: 1, field: 'category' },
							message: 'Peperoncino: y.'
						},
						{ field: 'title', message: 'Z.' }
					]
				}
			}).body
		);
		expect(html).toContain('La ricetta non è stata salvata:');
		expect([...html.matchAll(/<a href="([^"]*)">Correggi</g)].map((m) => m[1])).toEqual([
			'/aggiungi/ricetta/ingredients/2/unit',
			'/aggiungi/ricetta/new_ingredients/1/category',
			'/aggiungi/ricetta/title'
		]);
		expect(html).toMatch(/<button type="submit">\s*Salva la ricetta\s*<\/button>/);
	});
});

describe('photo section of the summary', () => {
	const choices: Choices = { ...noChoices, ingredients: [{ id: 'farina', name: 'Farina' }] };
	const draft = {
		title: 'Torta',
		ingredients: [{ ingredient: 'farina' }, { ingredient: 'peperoncino' }],
		new_ingredients: { peperoncino: 'Peperoncino' }
	};
	/** The label and the accepted types of each file control. */
	const controls = (html: string) =>
		[
			...html.matchAll(
				/<label for="([^"]*)">([^<]*)<\/label>\s*<input type="file" id="([^"]*)" accept="([^"]*)"/g
			)
		].map(([, target, label, id, accept]) => [target === id && label, accept]);
	const types = 'image/jpeg,image/png,image/webp';

	it('has a control for the recipe and one for its new ingredient', () => {
		const html = summary('recipe', draft, choices);
		expect(html).toContain('<h2>Foto</h2>');
		expect(html).toContain('Le foto sono facoltative.');
		expect(html.match(/type="file"/g)).toHaveLength(2);
		expect(controls(html)).toEqual([
			['Foto della ricetta', types],
			['Foto di "Peperoncino"', types]
		]);
		expect(html).not.toContain('data/photos');
		expect(html).not.toContain('>Togli<');
		expect(html.indexOf('</dl>')).toBeLessThan(html.indexOf('<h2>Foto</h2>'));
		expect(html.indexOf('<h2>Foto</h2>')).toBeLessThan(html.indexOf('<form'));
	});

	it('has one control for an ingredient alone', () => {
		const html = summary('ingredient', { name: 'Zenzero' });
		expect(html.match(/type="file"/g)).toHaveLength(1);
		expect(controls(html)).toEqual([["Foto dell'ingrediente", types]]);
	});

	it('names a chosen file, with a button to remove it', () => {
		const photos = { photo: new File(['a'], 'IMG_1234.jpg') };
		const html = clean(
			render(SummaryScreen, { props: { ...props('recipe', 'riepilogo', draft, choices), photos } })
				.body
		);
		expect(html).toContain('IMG_1234.jpg</span>');
		expect(html).toMatch(
			/<button type="button" aria-label="Togli Foto della ricetta">\s*Togli\s*<\/button>/
		);
		expect(html.match(/>\s*Togli\s*</g)).toHaveLength(1);
	});

	it('waits for a photo being prepared, and tells an unreadable one', () => {
		const photos = { photo: new File(['a'], 'IMG_1234.jpg') };
		const html = (status: PhotoStatus, entry = 'photo') =>
			clean(
				render(SummaryScreen, {
					props: {
						...props('recipe', 'riepilogo', draft, choices),
						photos,
						photoStatus: { [entry]: status }
					}
				}).body
			);
		const preparing = html('preparing');
		expect(preparing).toContain('Preparo la foto…');
		expect(preparing).toMatch(/<button type="submit" disabled/);
		expect(preparing).toContain('aria-label="Togli Foto della ricetta"');
		const unreadable = html('unreadable');
		expect(unreadable).toMatch(
			/id="photo-error"[^>]*>Il file non è leggibile. Scegli un'immagine JPEG, PNG o WebP.</
		);
		expect(unreadable).toContain('IMG_1234.jpg</span>');
		expect(unreadable).toMatch(/<button type="submit">/);
		// The photo of an ingredient no longer in the recipe is not waited for.
		expect(html('preparing', 'photo:altro')).toMatch(/<button type="submit">/);
	});

	it('sends the form as multipart', () => {
		expect(summary('recipe', draft, choices)).toMatch(
			/<form method="POST" action="\?\/save" enctype="multipart\/form-data"/
		);
	});
});

describe('entry screens', () => {
	const choices: Choices = {
		...noChoices,
		ingredients: [
			{ id: 'aglio', name: 'Aglio' },
			{ id: 'farina', name: 'Farina' }
		]
	};
	const entry = (
		list: 'ingredients' | 'steps',
		n: number,
		key: string,
		draft: Draft = {},
		extra = {}
	) => {
		const flow = flowOf('recipe');
		const screen = entryScreen(list, n, key, draft)!;
		return clean(
			render(FieldScreen, { props: { screen, flow, draft, choices, onleave: () => {}, ...extra } })
				.body
		);
	};

	it('shows one field of an entry without progress', () => {
		const html = entry('ingredients', 2, 'quantity');
		expect(html).toContain('<p class="entry">Ingrediente 2</p>');
		expect(html).toContain('<h1 id="question">Quanto?</h1>');
		expect(html).toContain('Lascia vuoto per "q.b."');
		expect(html).not.toContain('Domanda');
		expect(html).not.toContain('<progress');
		expect(html).toMatch(/<input id="answer" type="text" inputmode="decimal"/);
		expect(buttons(html)).toEqual(['Precedente', 'Salta']);
		expect(html).not.toContain('href="/aggiungi"');
	});

	it('offers the ingredients of the database and notes a new one', () => {
		const html = entry('ingredients', 1, 'ingredient', { ingredients: [{ ingredient: 'aglio' }] });
		expect(html).toMatch(/<input id="answer" type="text" list="suggestions"[^>]*value="Aglio"/);
		expect(options(html.slice(html.indexOf('<datalist')))).toEqual([
			['Aglio', ''],
			['Farina', '']
		]);
		const fresh = entry('ingredients', 1, 'ingredient', {}, { input: 'Peperoncino' });
		expect(fresh).toContain(
			'<p class="note" role="status">"Peperoncino" non è tra gli ingredienti: sarà creato dopo la ricetta.</p>'
		);
	});

	it('suggests the groups already used in the list', () => {
		const draft = { steps_grouped: true, steps: [{ group: 'Impasto', text: 'Mescola.' }] };
		const html = entry('steps', 2, 'group', draft);
		expect(html).toContain('<p class="entry">Passaggio 2</p>');
		expect(options(html)).toEqual([['Impasto', '']]);
	});
});

describe('editing', () => {
	const choices = { ...courses, ingredients: [{ id: 'aglio', name: 'Aglio' }] };
	const draft: Draft = {
		title: 'Torta',
		servings: 4,
		lines_grouped: true,
		ingredients: [{ ingredient: 'aglio' }]
	};
	const flow = flowOf('recipe', draft, { id: 'torta' });
	const editing = (id: string) => ({
		screen: screenById(flow, id)!,
		flow,
		draft,
		choices,
		onleave: () => {}
	});
	const summaryWith = (edit = {}, extra = {}) =>
		clean(
			render(SummaryScreen, {
				props: {
					...editing('riepilogo'),
					edit: { version: 7, changed: false, ...edit },
					...extra
				}
			}).body
		);
	const hrefs = (html: string) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

	it('asks a question as adding does, without its number', () => {
		const html = clean(render(FieldScreen, { props: editing('servings') }).body);
		expect(html).toContain('>Per quante persone?</h1>');
		expect(html).toContain('Un numero intero, da 1 a 30.');
		expect(html).toMatch(/<input id="answer"[^>]*value="4"/);
		expect(html).not.toContain('Domanda');
		expect(buttons(html)).toEqual(['Precedente', 'Avanti']);
	});

	it('keeps every link in the edit', () => {
		const html = summaryWith(
			{},
			{
				errors: [
					{ field: 'title', message: 'Uno.' },
					{ field: 'ingredients', entry: { number: 1, field: 'group' }, message: 'Due.' }
				]
			}
		);
		expect(hrefs(html)).toContain('/modifica/ricetta/torta/ingredients/1/group');
		const list = clean(render(ListScreen, { props: editing('ingredients') }).body);
		expect(hrefs(list)).toContain('/modifica/ricetta/torta/ingredients/2/ingredient');
		const added = {
			...draft,
			ingredients: [{ ingredient: 'peperoncino' }],
			new_ingredients: { peperoncino: 'Peperoncino' }
		};
		const hub = clean(
			render(CreateScreen, {
				props: {
					...editing('riepilogo'),
					draft: added,
					flow: flowOf('recipe', added, { id: 'torta' })
				}
			}).body
		);
		expect(hrefs(hub)).toEqual(['/modifica/ricetta/torta/new_ingredients/1/category']);
		for (const href of [...hrefs(html), ...hrefs(list)])
			expect(href).toMatch(/^\/modifica\/ricetta\/torta\//);
	});

	it('has the buttons of the edit, and sends its version', () => {
		const html = summaryWith();
		expect(
			buttons(html)
				.slice(-2)
				.map((b) => b.trim())
		).toEqual(['Annulla', 'Salva le modifiche']);
		expect(html).not.toContain('Precedente');
		expect(html).toMatch(/<input type="hidden" name="version" value="7"/);
		expect(html).not.toContain('photo_removed');
		expect(html).not.toContain('Hai ripreso');
		const adding = summary('recipe', draft, choices);
		expect(
			buttons(adding)
				.slice(-2)
				.map((b) => b.trim())
		).toEqual(['Precedente', 'Salva la ricetta']);
		expect(adding).not.toMatch(/name="version"|Annulla|Foto attuale/);
	});

	it('tells the restored changes', () => {
		expect(summaryWith({ changed: true, restored: true })).toContain(
			'>Hai ripreso le modifiche non salvate.<'
		);
	});

	it('asks before it cancels', () => {
		const html = summaryWith({ changed: true }, { confirming: true });
		expect(
			buttons(html)
				.slice(-2)
				.map((b) => b.trim())
		).toEqual(['Sì, annulla le modifiche', 'Continua a modificare']);
		expect(html).not.toContain('Salva le modifiche');
	});

	it('shows the current photo, to remove or put back', () => {
		const photo = '/foto/ricette/torta';
		const current = summaryWith({ photo });
		expect(current).toMatch(/<img src="\/foto\/ricette\/torta" alt="Foto attuale"/);
		expect(current).toMatch(/aria-label="Togli Foto della ricetta">Togli</);
		const removed = summaryWith({ photo, photoRemoved: true });
		expect(removed).not.toContain('<img');
		expect(removed).toContain('>La foto sarà tolta quando salvi.<');
		expect(removed).toMatch(/>Rimetti</);
		expect(removed).toMatch(/name="photo_removed" value="1"/);
		const replaced = summaryWith({ photo }, { photos: { photo: new File(['a'], 'nuova.jpg') } });
		expect(replaced).toContain('nuova.jpg');
		expect(replaced).not.toContain('<img');
		expect(summaryWith()).not.toContain('<img');
	});
});
