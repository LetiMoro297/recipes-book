import { expect, test } from '@playwright/test';
import { content, serve } from './support.ts';

const back = '<a href="/" aria-label="Indietro"><svg ';
const pages = [
	'/schedario',
	'/ingredienti',
	'/ingredienti/aglio',
	'/ricette/pasta-aglio-olio',
	'/no-such-page'
];

/** The HTML without comments and without the scoping classes of Svelte. */
const clean = (html: string) =>
	html.replace(/<!--.*?-->/g, '').replace(/ ?class="svelte-\w+"/g, '');
/** The back button element, from its link to its closing tag. */
const backLink = (html: string) =>
	html.match(/<a href="\/" aria-label="Indietro">[\s\S]*?<\/a>/)?.[0] ?? '';

test.describe('back button', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	const htmls: Record<string, string> = {};

	test.beforeAll(async () => {
		site = await serve(content({ 'pasta-aglio-olio': 'Pasta aglio e olio' }, { aglio: 'Aglio' }));
		for (const path of ['/', ...pages]) htmls[path] = clean(await (await site.get(path)).text());
	});
	test.afterAll(() => site.stop());

	test('on every page but the home, once after the main element and not in the header', () => {
		for (const path of pages) {
			const html = htmls[path];
			expect(html.split(back), path).toHaveLength(2);
			expect(html.indexOf(back), path).toBeGreaterThan(html.indexOf('</main>'));
			expect(html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '', path).not.toContain(back);
		}
	});

	test('the button is a drawn arrow, not a character', () => {
		for (const path of pages) {
			const link = backLink(htmls[path]);
			expect(link, path).toContain('aria-hidden="true"');
			expect(link, path).toContain('fill="none"');
			expect(link, path).toContain('stroke="currentColor"');
			expect(link, path).not.toContain('←');
		}
	});

	test('not on the home', () => {
		expect(htmls['/']).not.toContain('aria-label="Indietro"');
	});
});
