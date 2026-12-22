import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import Page from './+page.svelte';

it('renders the choice page with two plain links', () => {
	const { head, body } = render(Page);
	const html = body.replace(/<!--.*?-->/g, '').replace(/ ?class="svelte-\w+"/g, '');
	expect(head).toContain('<title>Aggiungi – Ricettario collaborativo</title>');
	expect(html.match(/<h1[^>]*>([^<]*)</g)).toEqual(['<h1>Cosa vuoi aggiungere?<']);
	expect(
		[...html.matchAll(/<a [^>]*href="([^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]])
	).toEqual([
		['/aggiungi/ricetta', 'Una ricetta'],
		['/aggiungi/ingrediente', 'Un ingrediente']
	]);
	expect(html).toContain('da solo');
	const notice =
		'Per ora non si può salvare: la funzione tornerà presto. Le risposte restano in questo browser.';
	expect(html).toContain(notice);
	expect(html.indexOf(notice)).toBeLessThan(html.indexOf('<a '));
});
