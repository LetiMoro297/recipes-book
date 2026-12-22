import { describe, expect, it } from 'vitest';
import { recipeFields } from './fields.ts';
import type { Choices } from './choices.ts';
import { entryScreen } from './flow.ts';
import type { Draft } from './flow.ts';
import { maxEntries, maxTextLength, textLimitError } from './limits.ts';
import { readAnswer, submit } from './wizard.ts';

const noChoices: Choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };
const longtext = recipeFields.find((f) => f.key === 'description')!;
const longest = 'x'.repeat(maxTextLength);
const full = Array.from({ length: maxEntries }, () => ({ text: 'Mescola.' }));

describe('limits', () => {
	it('refuses a text over the limit only', () => {
		expect(textLimitError(longest)).toBeUndefined();
		expect(textLimitError(`${longest}x`)).toBe('Il testo è troppo lungo.');
	});

	it('refuses a typed text over the limit', () => {
		expect(readAnswer(longtext, longest, []).value).toBe(longest);
		expect(readAnswer(longtext, `${longest}x`, []).error).toBe('Il testo è troppo lungo.');
	});

	it('starts no entry beyond the last allowed one', () => {
		const draft: Draft = { steps: full };
		const screen = entryScreen('steps', maxEntries + 1, 'text', draft)!;
		const result = submit(screen, draft, 'Cuoci.', noChoices, 'next');
		expect(result.draft).toBe(draft);
		const last = entryScreen('steps', maxEntries, 'text', draft)!;
		expect(submit(last, draft, 'Cuoci.', noChoices, 'next').draft.steps).toEqual([
			...full.slice(0, -1),
			{ text: 'Cuoci.' }
		]);
	});
});
