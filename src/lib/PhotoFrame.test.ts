import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('photo frame', () => {
	it('has the layout rules in its style: full column on phones, capped height and centred from tablet up', () => {
		const style = readFileSync('src/lib/PhotoFrame.svelte', 'utf8');
		const [base, tablet] = style.split('@media (min-width: 48rem)');
		const declaration = (block: string | undefined, property: string) =>
			block?.match(new RegExp(`\\b${property}: ([^;]+);`))?.[1].trim();
		const photoRule = (block: string | undefined) => block?.match(/\.photo \{([^}]*)\}/)?.[1];

		expect(tablet, 'the @media block exists').toBeDefined();
		expect(declaration(photoRule(base), 'width')).toBe('100%');
		expect(declaration(photoRule(base), 'margin-inline')).toBe('auto');
		expect(declaration(photoRule(tablet), 'height')).toBe('min(25vh, 450px)');
		expect(declaration(photoRule(tablet), 'width')).toBe('calc(min(25vh, 450px) * var(--ratio))');
		expect(style).toContain('object-fit: cover');
	});

	it('is the one component of the recipe page and of the ingredient page, with no size set on it by the pages', () => {
		const recipePage = readFileSync('src/routes/ricette/[id]/+page.svelte', 'utf8');
		const ingredientPage = readFileSync('src/routes/ingredienti/[id]/+page.svelte', 'utf8');
		expect(recipePage).toContain('ratio="4 / 3"');
		expect(ingredientPage).toContain('ratio="1 / 1"');
		for (const page of [recipePage, ingredientPage]) {
			const tag = page.match(/<PhotoFrame [^>]*\/>/)?.[0];
			expect(tag).toBeDefined();
			expect(tag).not.toMatch(/\b(width|height)=/);
		}
	});
});
