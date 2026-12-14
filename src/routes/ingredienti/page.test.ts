import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Page from './+page.svelte';

const view = (ingredients: { id: string; name: string }[]) => {
	const { body, head } = render(Page, { props: { data: { ingredients } } });
	return { head, body: body.replace(/<!--.*?-->/g, '').replace(/ ?svelte-\w+/g, '') };
};

describe('ingredient list page', () => {
	it('has the title and one visible h1', () => {
		const { head, body } = view([]);
		expect(head).toContain('<title>Ingredienti – Ricettario collaborativo</title>');
		expect(body.match(/<h1/g)).toHaveLength(1);
		expect(body).toMatch(/<h1[^>]*>Ingredienti<\/h1>/);
		expect(body).not.toContain('sr-only');
	});

	it('lists the links in the order given', () => {
		const { body } = view([
			{ id: 'aglio', name: 'Aglio' },
			{ id: 'olio', name: 'Olio' }
		]);
		expect([...body.matchAll(/<a href="([^"]*)">([^<]*)<\/a>/g)].map((m) => [m[1], m[2]])).toEqual([
			['/ingredienti/aglio', 'Aglio'],
			['/ingredienti/olio', 'Olio']
		]);
		expect(body).not.toContain('Nessun ingrediente.');
	});

	it('says there is none, with no link, when empty', () => {
		const { body } = view([]);
		expect(body).toContain('Nessun ingrediente.');
		expect(body).not.toContain('<a');
	});

	it('shows names as text', () => {
		expect(view([{ id: 'pepe', name: 'Sale & <pepe>' }]).body).toContain('Sale &amp; &lt;pepe>');
	});

	it('has no back link', () => {
		expect(view([{ id: 'aglio', name: 'Aglio' }]).body).not.toContain('←');
	});
});
