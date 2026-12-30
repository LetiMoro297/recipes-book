import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import {
	cleanName,
	equalEntry,
	pruneNewEntries,
	readNewEntries,
	resolveEntry,
	withNewEntries
} from './new-entries.ts';

const choices: Choices = {
	courses: [{ id: 'primo', name: 'Primo' }],
	categories: [{ id: 'fruttasecca', name: 'Fruttasecca' }],
	units: [{ id: 'cucchiaio', name: 'cucchiaio', plural: 'cucchiai' }],
	tools: [{ id: 'q-b', name: 'Q.b.' }],
	ingredients: []
};

describe('cleaning', () => {
	it('trims, joins spaces and sets the case by list', () => {
		expect(cleanName('categories', '  frutta   secca ')).toBe('Frutta secca');
		expect(cleanName('tools', 'pentola a Pressione')).toBe('Pentola a Pressione');
		expect(cleanName('units', ' Mazzetto ')).toBe('mazzetto');
	});
});

describe('resolving a name', () => {
	it('reuses an equal entry, ignoring case, spaces and accents', () => {
		expect(resolveEntry('courses', ' PRIMO ', choices)).toEqual({ id: 'primo' });
		expect(resolveEntry('categories', 'frutta sécca', choices)).toEqual({ id: 'fruttasecca' });
	});

	it('matches the plural of a unit, after the names', () => {
		expect(resolveEntry('units', ' Cucchiài ', choices)).toEqual({ id: 'cucchiaio' });
		const more = {
			...choices,
			units: [...choices.units, { id: 'cucchiai', name: 'cucchiai' }]
		};
		expect(resolveEntry('units', 'cucchiai', more)).toEqual({ id: 'cucchiai' });
	});

	it('gives a new entry a free id', () => {
		expect(resolveEntry('courses', 'contorno', choices)).toEqual({
			id: 'contorno',
			name: 'Contorno'
		});
		expect(resolveEntry('tools', 'Q b', choices)).toEqual({ id: 'q-b-2', name: 'Q b' });
	});

	it('refuses a name without an id', () => {
		expect(resolveEntry('courses', '!!!', choices)).toHaveProperty('error');
		expect(resolveEntry('courses', '  ', choices)).toHaveProperty('error');
	});
});

describe('equal entry', () => {
	const units = [
		{ id: 'cucchiaio', name: 'cucchiaio', plural: 'cucchiai' },
		{ id: 'caffe', name: 'caffè', plural: null }
	];
	const equal = (...names: string[]) => equalEntry(units, 'fetta', names)?.id;

	it('compares names and plurals both ways, ignoring case, spaces and accents', () => {
		expect(equal('Cuc chiàio')).toBe('cucchiaio');
		expect(equal('CUCCHIAI')).toBe('cucchiaio');
		expect(equal('fetta', 'cucchiaio')).toBe('cucchiaio');
		expect(equal('fetta', 'cucchiai')).toBe('cucchiaio');
		expect(equal('fetta', 'caffe')).toBe('caffe');
		expect(equal('fetta', 'fette')).toBeUndefined();
	});

	it('leaves the entry itself out', () => {
		expect(equalEntry(units, 'caffe', ['Caffe'])).toBeUndefined();
	});
});

describe('draft entries', () => {
	it('adds courses at the end and tools in name order', () => {
		const all = withNewEntries(choices, {
			new_entries: {
				courses: { antipasto: { name: 'Antipasto' } },
				tools: { frusta: { name: 'Frusta' } }
			}
		});
		expect(all.courses.map((c) => c.name)).toEqual(['Primo', 'Antipasto']);
		expect(all.tools.map((c) => c.name)).toEqual(['Frusta', 'Q.b.']);
		expect(withNewEntries(choices, {})).toBe(choices);
	});

	it('drops damaged entries and cleans the others', () => {
		expect(
			readNewEntries({
				courses: { a: {}, contorno: { name: ' contorno ' } },
				units: { b: { name: 'b', plural: 2 }, c: { name: 'C', plural: ' ' } },
				colours: { red: { name: 'Red' } }
			})
		).toEqual({
			entries: { courses: { contorno: { name: 'Contorno' } }, units: { c: { name: 'c' } } },
			ok: false
		});
		expect(readNewEntries(undefined)).toEqual({ entries: {}, ok: true });
		expect(readNewEntries([]).ok).toBe(false);
		expect(readNewEntries({ tools: { 'Not an id': { name: 'X' } } }).ok).toBe(false);
	});

	it('prunes the entries no answer uses', () => {
		const entries = {
			courses: { contorno: { name: 'Contorno' } },
			categories: { spezie: { name: 'Spezie' } },
			units: { mazzetto: { name: 'mazzetto' } },
			tools: { frusta: { name: 'Frusta' } }
		};
		const used = {
			course: 'contorno',
			tools: ['frusta'],
			ingredients: [{ unit: 'mazzetto' }],
			ingredient_drafts: { pepe: { category: 'spezie' } },
			new_entries: entries
		};
		expect(pruneNewEntries(used)).toEqual(used);
		expect(pruneNewEntries({ course: 'primo', new_entries: entries })).toEqual({
			course: 'primo'
		});
		expect(pruneNewEntries({ category: 'spezie', new_entries: entries }).new_entries).toEqual({
			categories: entries.categories
		});
	});
});
