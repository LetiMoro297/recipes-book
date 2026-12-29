import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { flowOf } from './flow.ts';
import NewEntryScreen from './NewEntryScreen.svelte';

/** What the text screen gives the field screen it is made of, which is replaced to press its buttons. */
const shown = vi.hoisted(
	() =>
		[] as {
			progress?: unknown;
			onleave: (direction: 'next' | 'back', draft: Record<string, unknown>) => void;
		}[]
);
vi.mock('./FieldScreen.svelte', () => ({
	default: (_: unknown, props: (typeof shown)[number]) => void shown.push(props)
}));

describe('the name screen of a new entry', () => {
	it('has no progress line, and "Precedente" only returns to its question', () => {
		for (const source of ['courses', 'categories'] as const) {
			const ondone = vi.fn();
			const oncancel = vi.fn();
			const flow = flowOf('recipe', {});
			const choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };
			// Reading the body is what renders.
			expect(
				render(NewEntryScreen, { props: { source, flow, choices, ondone, oncancel } }).body
			).toBeDefined();
			const screen = shown.at(-1)!;
			expect(screen.progress).toBeUndefined();
			screen.onleave('back', { name: 'contorno' });
			expect(oncancel).toHaveBeenCalledOnce();
			expect(ondone).not.toHaveBeenCalled();
		}
	});
});
