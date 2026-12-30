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

it('gives a recipe with a missing ingredient, and the red screen, readable text', () => {
	const ink = color('--color-ink')!;
	const soft = color('--missing-soft')!;
	expect(contrast(ink, soft)).toBeGreaterThanOrEqual(4.5);
	expect(contrast(color('--missing-ink')!, soft)).toBeGreaterThanOrEqual(4.5);
	expect(contrast(ink, color('--missing-page')!)).toBeGreaterThanOrEqual(4.5);
	// Same specificity as the diet colours: it must come after them.
	expect(css.indexOf('[data-missing]')).toBeGreaterThan(css.lastIndexOf("[data-diet='"));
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

it('writes the card links in the dark diet shade, readable on the soft colour', () => {
	for (const diet of diets) {
		const [ink, soft] = [color(`--diet-${diet}-ink`), color(`--diet-${diet}-soft`)];
		expect(contrast(ink!, soft!), diet).toBeGreaterThanOrEqual(4.5);
	}
	for (const [file, selector] of [
		['src/lib/IndexCard.svelte', '\\.recipe'],
		['src/lib/IngredientCard.svelte', 'a']
	]) {
		const rule = readFileSync(file, 'utf8').match(
			new RegExp(`\\n\\t${selector}\\s*\\{[^}]*\\}`)
		)?.[0];
		expect(rule, file).toMatch(/\scolor:\s*var\(--accent-ink\);/);
	}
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

it('fills the viewport from the shared layout, with room for the back button at the bottom', () => {
	expect(css).toMatch(/body\s*\{[^}]*display:\s*flex;[^}]*min-height:\s*100dvh/);
	expect(css).toMatch(/main\.page\s*\{[^}]*flex:\s*1;/);
	const button = readFileSync('src/lib/BackButton.svelte', 'utf8');
	const rem = (source: string, property: string) =>
		Number(source.match(new RegExp(`\\s${property}:\\s*([\\d.]+)rem;`))?.[1]);
	const padding = rem(css.match(/main\.page\s*\{[^}]*\}/)![0], 'padding-bottom');
	expect(padding).toBeGreaterThanOrEqual(rem(button, 'bottom') + rem(button, 'height'));
	expect(padding).toBeLessThanOrEqual(6);
	for (const file of readdirSync('src', { recursive: true, encoding: 'utf8' })) {
		if (file.endsWith('.svelte') && !file.endsWith('+layout.svelte')) {
			// A minimum in rem sizes a control; any other minimum height could fill the screen.
			expect(readFileSync(`src/${file}`, 'utf8'), file).not.toMatch(
				/100dvh|100vh|min-height:(?!\s*[\d.]+rem\b)/
			);
		}
	}
});

it('defines the menu texts in the labels, renders the menu from the layout only', () => {
	const labels = readFileSync('src/lib/labels.ts', 'utf8');
	const menu = readFileSync('src/lib/SiteMenu.svelte', 'utf8');
	for (const text of ['Menu', 'Chiudi il menu', 'Ricette', 'Ingredienti']) {
		expect(labels).toContain(`'${text}'`);
		expect(menu.replace(/<style>[\s\S]*<\/style>/, ''), text).not.toMatch(
			new RegExp(`['">]${text}['"<]`)
		);
	}
	const users = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(
		(f) => /\.(svelte|ts)$/.test(f) && readFileSync(`src/${f}`, 'utf8').includes('SiteMenu.svelte')
	);
	expect(users.filter((f) => !f.endsWith('.test.ts'))).toEqual(['routes/+layout.svelte']);
});

it('declares the menu transitions only without a reduced motion preference', () => {
	const style = readFileSync('src/lib/SiteMenu.svelte', 'utf8').match(
		/<style>([\s\S]*)<\/style>/
	)![1];
	const start = style.indexOf('@media (prefers-reduced-motion: no-preference)');
	expect(start).toBeGreaterThan(-1);
	// The end of the block: the brace that brings the depth back to zero.
	let depth = 0;
	let end = style.indexOf('{', start);
	do depth += style[end] === '{' ? 1 : style[end] === '}' ? -1 : 0;
	while (depth > 0 && ++end < style.length);
	expect(style.slice(start, end)).toContain('transition');
	expect(style.slice(0, start) + style.slice(end)).not.toContain('transition');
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

it('draws the card index box and its top view in the colours of the chest, plain', () => {
	expect(color('--box-wood')).toBe('#775438');
	expect(color('--box-cream')).toBe('#efe4cf');
	expect(contrast(color('--color-ink')!, color('--box-cream')!)).toBeGreaterThanOrEqual(4.5);
	for (const [file, selector] of [
		['src/routes/schedario/+page.svelte', '.box'],
		['src/routes/+page.svelte', '.top-view']
	]) {
		const source = readFileSync(file, 'utf8');
		const rule = source.match(new RegExp(`\\n\\t\\${selector}\\s*\\{[^}]*\\}`))?.[0] ?? '';
		expect(rule).toContain('var(--box-wood)');
		expect(rule).toContain('var(--box-cream)');
		expect(rule).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
		expect(source).not.toContain('repeating-linear-gradient');
	}
});

it('declares the viewport meta tag in both HTML shells', () => {
	for (const file of ['src/app.html', 'src/error.html']) {
		expect(readFileSync(file, 'utf8'), file).toMatch(
			/<meta\s+name="viewport"\s+content="width=device-width, initial-scale=1"/
		);
	}
});

it('centres the page column in the shared styles, and the shared layout uses it', () => {
	const rule = css.match(/\n\.page\s*\{([^}]*)\}/)?.[1] ?? '';
	expect(rule).toMatch(/max-width:\s*\d/);
	expect(rule).toMatch(/margin:\s*0 auto;/);
	expect(readFileSync('src/routes/+layout.svelte', 'utf8')).toMatch(/<main[^>]*class="page"/);
});
