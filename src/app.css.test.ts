import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { diets } from './lib/content-codes.ts';

const css = readFileSync('src/app.css', 'utf8');
const color = (name: string) => css.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];

const luminance = (hex: string) => {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

it('defines the palette once, with readable text on paper', () => {
	const [paper, ink] = [color('--color-paper'), color('--color-ink')];
	expect(paper).toBeDefined();
	expect(ink).toBeDefined();
	expect(contrast(paper!, ink!)).toBeGreaterThanOrEqual(4.5);
});

it('uses a serif stack for the headings', () => {
	expect(css).toMatch(/--font-serif:[^;]*\bserif;/);
	expect(css).toMatch(/h1,\s*h2,\s*h3\s*\{[^}]*font-family:\s*var\(--font-serif\)/);
});

it('defines a strong and a soft colour for exactly the diets', () => {
	const defined = [...css.matchAll(/--diet-([a-z]+?)(-soft)?:/g)].map((m) => m[1]);
	expect([...new Set(defined)].sort()).toEqual([...diets].sort());
	for (const diet of diets) {
		expect(color(`--diet-${diet}`), diet).toBeDefined();
		expect(color(`--diet-${diet}-soft`), diet).toBeDefined();
	}
});

it('loads nothing from outside', () => {
	expect(css).not.toContain('@font-face');
	expect(css).not.toContain('@import');
	expect(css).not.toContain('url(');
});

it('defines the hidden text style once, in the stylesheet', () => {
	expect(css).toMatch(/\.sr-only\s*\{/);
	const components = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) =>
		f.endsWith('.svelte')
	);
	expect(components.length).toBeGreaterThan(0);
	for (const file of components) {
		expect(readFileSync(`src/${file}`, 'utf8'), file).not.toMatch(/\.sr-only\s*\{/);
	}
});

it('fills the viewport from the shared layout, with a small bottom padding', () => {
	expect(css).toMatch(/body\s*\{[^}]*display:\s*flex;[^}]*min-height:\s*100dvh/);
	expect(css).toMatch(/main\.page\s*\{[^}]*flex:\s*1;[^}]*padding-bottom:\s*2rem/);
	for (const file of readdirSync('src', { recursive: true, encoding: 'utf8' })) {
		if (file.endsWith('.svelte') && !file.endsWith('+layout.svelte')) {
			expect(readFileSync(`src/${file}`, 'utf8'), file).not.toMatch(/100dvh|100vh|min-height/);
		}
	}
});

it('defines the back link texts once, in the labels, and uses one component', () => {
	const read = (f: string) => readFileSync(`src/${f}`, 'utf8');
	expect(read('lib/labels.ts')).toContain("homeLinkLabel = 'Torna alla home'");
	expect(read('lib/labels.ts')).toContain("cardLinkLabel = 'Scheda ricetta'");
	for (const page of ['ricette', 'ingredienti']) {
		const source = read(`routes/${page}/[id]/+page.svelte`);
		expect(source).not.toMatch(/Torna alla home|Scheda ricetta|<a href="\/">/);
		expect(source).toContain('<BackLink ');
	}
});

it('defines the thread colours once, and the home uses them and no colour value', () => {
	expect(css.match(/--thread-[a-z]+:/g)!.length).toBeGreaterThanOrEqual(2);
	const home = readFileSync('src/routes/+page.svelte', 'utf8');
	expect(home).toContain('var(--thread-');
	expect(home).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
});

it('defines the open box label once, in the labels', () => {
	expect(readFileSync('src/lib/labels.ts', 'utf8')).toContain("openBoxLabel = 'Apri lo schedario'");
	expect(readFileSync('src/routes/+page.svelte', 'utf8')).not.toContain('Apri lo schedario');
});
