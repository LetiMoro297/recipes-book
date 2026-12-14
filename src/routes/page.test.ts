import { render } from 'svelte/server';
import { expect, it, vi } from 'vitest';

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
const { default: Page } = await import('./+page.svelte');

const { body } = render(Page);
const hidden = (html: string) => html.replace(/<svg[\s\S]*?<\/svg>/g, '');

it('has one h1 read as the site name, with the drawing hidden', () => {
	expect(body.match(/<h1[\s\S]*?<\/h1>/g)).toHaveLength(1);
	const h1 = body.match(/<h1[\s\S]*?<\/h1>/)![0];
	expect(h1).toMatch(/<svg[^>]*aria-hidden="true"/);
	expect(
		hidden(h1)
			.replace(/<[^>]*>/g, '')
			.trim()
	).toBe('Ricettario collaborativo');
});

it('has one link to the card index, named and without visible text', () => {
	const links = body.match(/<a\b[^>]*>[\s\S]*?<\/a>/g)!;
	expect(links).toHaveLength(1);
	expect(links[0]).toMatch(/href="\/schedario"/);
	expect(links[0]).toMatch(/aria-label="Apri lo schedario"/);
	expect(links[0]).toMatch(/<svg[^>]*aria-hidden="true"/);
	expect(
		hidden(links[0])
			.replace(/<[^>]*>/g, '')
			.trim()
	).toBe('');
});

it('has no image and no data URL', () => {
	expect(body).not.toMatch(/<img|data:/);
});
