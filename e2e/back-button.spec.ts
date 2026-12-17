import { expect, test } from '@playwright/test';
import { content, serve } from './support.ts';

const back = '<a href="/" aria-label="Indietro"><span aria-hidden="true">←</span></a>';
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

	test('not on the home', () => {
		expect(htmls['/']).not.toContain('aria-label="Indietro"');
		expect(htmls['/']).not.toContain('←');
	});
});
