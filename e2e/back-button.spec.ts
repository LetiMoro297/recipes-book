import { expect, test } from '@playwright/test';
import { content, serve } from './support.ts';

/** Every page but the home, with the target of its button. */
const parents = {
	'/schedario': '/',
	'/ingredienti': '/',
	'/ingredienti/aglio': '/ingredienti',
	'/ricette/pasta-aglio-olio': '/schedario',
	'/aggiungi': '/',
	'/aggiungi/ingrediente/name': '/aggiungi',
	'/no-such-page': '/',
	'/ricette/nope': '/'
};
const pages = Object.keys(parents) as (keyof typeof parents)[];

/** The HTML without comments and without the scoping classes of Svelte. */
const clean = (html: string) =>
	html.replace(/<!--.*?-->/g, '').replace(/ ?class="svelte-\w+"/g, '');
/** The back button element, from its link to its closing tag. */
const backLink = (html: string) =>
	html.match(/<a href="[^"]*" aria-label="Indietro">[\s\S]*?<\/a>/)?.[0] ?? '';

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
			expect(html.split('aria-label="Indietro"'), path).toHaveLength(2);
			expect(html.indexOf('aria-label="Indietro"'), path).toBeGreaterThan(html.indexOf('</main>'));
		}
	});

	test('goes one level up', () => {
		for (const path of pages)
			expect(backLink(htmls[path]), path).toContain(
				`<a href="${parents[path]}" aria-label="Indietro"><svg `
			);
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
