import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { loadDraft, sameDraft, saveSlot } from './draft-store.ts';
import { checkAnswer } from './fields.ts';
import { entryScreen, flowOf, screenById } from './flow.ts';
import type { Draft, FieldScreen as Question, Screen } from './flow.ts';
import FieldScreen from './FieldScreen.svelte';
import { removeEntry } from './lists.ts';
import NewEntryScreen from './NewEntryScreen.svelte';
import { addEntries, confirmName, unitEntry, withNewEntries, withPicked } from './new-entries.ts';
import { WizardState } from './wizard-state.svelte.ts';
import { entryRows, submit, summaryRows } from './wizard.ts';

const choices: Choices = {
	courses: [{ id: 'primo', name: 'Primo' }],
	categories: [],
	units: [],
	tools: [],
	ingredients: [{ id: 'aglio', name: 'Aglio' }]
};
const storage = () => {
	const items = new Map<string, string>();
	return {
		getItem: (k: string) => items.get(k) ?? null,
		setItem: (k: string, v: string) => void items.set(k, v),
		removeItem: (k: string) => void items.delete(k)
	} as Storage;
};
const courseScreen = screenById(flowOf('recipe', {}), 'course') as Question;
const contorno = { courses: { contorno: { name: 'Contorno' } } };
const leaveCourse = (draft: Draft, value: string) =>
	submit(courseScreen, draft, value, withNewEntries(choices, draft), 'next').draft;

describe('new entry screen', () => {
	it('asks the name with one text input', () => {
		const flow = flowOf('recipe', {});
		const { body } = render(NewEntryScreen, {
			props: { source: 'courses', flow, choices, ondone: () => {}, oncancel: () => {} }
		});
		expect(body).toContain('Nome della nuova portata?');
		expect(body).not.toMatch(/<progress|Domanda \d/);
		expect(body.match(/<input/g)).toHaveLength(1);
		expect(body).toContain('Precedente');
		expect(body).toContain('Avanti');
	});

	it('refuses a blank name and one without letters or digits', () => {
		const field = { key: 'name', kind: 'text', required: true, entryName: true } as const;
		const named = { ...field, question: '', hint: '' };
		expect(checkAnswer(named, undefined)).toBeDefined();
		expect(checkAnswer(named, '!!!')).toBeDefined();
		expect(checkAnswer(named, 'Contorno')).toBeUndefined();
	});
});

describe('new entries in the draft', () => {
	it('keeps one while an answer uses it, and drops it after', () => {
		const stored = { course: 'primo' };
		const kept = leaveCourse({ ...stored, new_entries: contorno }, 'contorno');
		expect(kept).toEqual({ course: 'contorno', new_entries: contorno });
		const back = leaveCourse(kept, 'primo');
		expect(sameDraft(back, stored)).toBe(true);
	});

	it('shows it by name on the summary and survives a reload', () => {
		const store = storage();
		const draft = { course: 'contorno', new_entries: contorno };
		saveSlot(store, 'ricettario:aggiungi:ricetta', { draft });
		const loaded = loadDraft(store, 'recipe');
		expect(loaded).toEqual(draft);
		const rows = summaryRows(flowOf('recipe', loaded), loaded, withNewEntries(choices, loaded));
		expect(rows.find((r) => r.screen.id === 'course')?.text).toBe('Contorno');
	});

	it('keeps the new category of a stored ingredient draft', () => {
		const store = storage();
		const draft = {
			category: 'spezie',
			new_entries: { categories: { spezie: { name: 'Spezie' } } }
		};
		saveSlot(store, 'ricettario:aggiungi:ingrediente', { draft });
		expect(loadDraft(store, 'ingredient')).toEqual(draft);
	});

	it('offers it after the stored courses, selected', () => {
		const draft = { course: 'contorno', new_entries: contorno };
		const { body } = render(FieldScreen, {
			props: {
				screen: courseScreen,
				flow: flowOf('recipe', draft),
				draft,
				choices: withNewEntries(choices, draft),
				onleave: () => {}
			}
		});
		const options = [...body.matchAll(/<option value="([^"]*)"([^>]*)>/g)];
		expect(options.map((m) => m[1])).toEqual(['primo', 'contorno', '+']);
		expect(options[1][2]).toContain('selected');
	});

	it('drops the damaged ones and keeps the other answers', () => {
		const store = storage();
		saveSlot(store, 'ricettario:aggiungi:ingrediente', {
			draft: {
				name: 'Pepe',
				new_entries: {
					categories: { spezie: {} },
					units: { a: { name: 'a', plural: 1 } },
					colours: { red: { name: 'Red' } }
				}
			}
		});
		expect(loadDraft(store, 'ingredient')).toEqual({ name: 'Pepe' });
	});

	it('writes the plural on the line, and drops the unit with the line', () => {
		const draft = {
			ingredients: [{ ingredient: 'aglio', quantity: 2, unit: 'mazzetto' }],
			new_entries: { units: { mazzetto: { name: 'mazzetto', plural: 'mazzetti' } } }
		};
		const [row] = entryRows('ingredients', draft, withNewEntries(choices, draft));
		expect(row.text).toBe('2 mazzetti Aglio');
		expect(row.problem).toBeUndefined();
		expect(removeEntry(draft, 'ingredients', 1)).toEqual({});
	});

	it('offers a new category to the next new ingredient and names it, after a reload', () => {
		const store = storage();
		saveSlot(store, 'ricettario:aggiungi:ricetta', {
			draft: {
				ingredients: [{ ingredient: 'pepe' }, { ingredient: 'sale' }],
				new_ingredients: { pepe: 'Pepe', sale: 'Sale' },
				ingredient_drafts: { pepe: { category: 'spezie' } },
				new_entries: { categories: { spezie: { name: 'Spezie' } } }
			}
		});
		const draft = loadDraft(store, 'recipe');
		const screen = entryScreen('new_ingredients', 2, 'category', draft)!;
		expect(offered(screen, draft, choices)).toContain('Spezie');
		const rows = summaryRows(flowOf('recipe', draft), draft, withNewEntries(choices, draft));
		const created = rows.find((r) => r.screen.id === 'new_ingredients');
		expect(created?.entries?.[0].text).toBe('Pepe: Spezie');
		// Nothing is written before the save: the database's choices do not have it.
		expect(choices.categories).toEqual([]);
	});

	it('lets the screens after a new entry be reached', () => {
		const wizard = new WizardState('ingredient', storage());
		wizard.move({
			name: 'Pepe',
			category: 'spezie',
			new_entries: { categories: { spezie: { name: 'Spezie' } } }
		});
		expect(wizard.redirectTarget('cost', choices)).toBeUndefined();
	});
});

/** The options of a screen's `<select>`, as the page renders them with the draft's new entries. */
function offered(screen: Screen, draft: Draft, all: Choices) {
	const { body } = render(FieldScreen, {
		props: {
			screen,
			flow: flowOf('recipe', draft),
			draft,
			choices: withNewEntries(all, draft),
			onleave: () => {}
		}
	});
	return [...body.matchAll(/<option value="[^"]*"[^>]*>([^<]*)</g)].map((m) => m[1]);
}

describe('the other list questions', () => {
	const draft = {
		ingredients: [{ ingredient: 'pepe', quantity: 1 }],
		new_ingredients: { pepe: 'Pepe' }
	};

	it('offers "Altro…" on the unit of a line and the category of a new ingredient', () => {
		for (const screen of [
			entryScreen('ingredients', 1, 'unit', draft)!,
			entryScreen('new_ingredients', 1, 'category', draft)!
		])
			expect(offered(screen, draft, choices).at(-1)).toBe('Altro…');
	});

	it('adds a confirmed tool after those picked', () => {
		const tools = screenById(flowOf('recipe', {}), 'tools') as Question;
		const all = { ...choices, tools: [{ id: 'pentola', name: 'Pentola' }] };
		const chosen = confirmName('tools', 'frusta', all)!;
		const current = addEntries<Draft>({}, 'tools', { [chosen.id]: chosen.entry! });
		const picks = withPicked(['pentola'], chosen.id);
		const next = submit(tools, current, picks, withNewEntries(all, current), 'next');
		expect(next.draft.tools).toEqual(['pentola', 'frusta']);
		expect(withPicked(picks, 'pentola')).toBe(picks);
	});
});

describe('units from the text screens', () => {
	const stored = {
		...choices,
		units: [{ id: 'cucchiaio', name: 'cucchiaio', plural: 'cucchiai' }]
	};
	const draft = {
		ingredients: [
			{ ingredient: 'aglio', quantity: 1, unit: 'mazzetto' },
			{ ingredient: 'aglio', quantity: 2 }
		],
		new_entries: { units: { mazzetto: { name: 'mazzetto', plural: 'mazzetti' } } }
	};
	const all = withNewEntries(stored, draft);

	it('asks the plural of a new one only, and can skip it', () => {
		expect(confirmName('units', 'Noce', all)).toEqual({
			id: 'noce',
			entry: { name: 'noce' },
			askPlural: true
		});
		expect(unitEntry('noce', '')).toEqual({ name: 'noce' });
		expect(unitEntry('noce', ' Noci ')).toEqual({ name: 'noce', plural: 'noci' });
		expect(confirmName('units', 'cucchiaio', all)).toEqual({ id: 'cucchiaio', askPlural: false });
	});

	it("reuses the draft's own unit by its plural", () => {
		expect(confirmName('units', 'mazzetti', all)).toEqual({ id: 'mazzetto', askPlural: false });
	});

	it('gives both lines the same unit when typed twice, listed once', () => {
		const chosen = confirmName('units', 'Mazzetto', all)!;
		expect(chosen).toEqual({ id: 'mazzetto', askPlural: false });
		const screen = entryScreen('ingredients', 2, 'unit', draft)!;
		const next = submit(screen, draft, chosen.id, all, 'next').draft;
		expect((next.ingredients as Draft[]).map((l) => l.unit)).toEqual(['mazzetto', 'mazzetto']);
		expect(offered(screen, next, stored).filter((o) => o === 'mazzetto')).toHaveLength(1);
	});
});
