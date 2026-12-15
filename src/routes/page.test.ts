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
	const images = links[0].match(/<img\b[^>]*>/g)!;
	expect(images).toHaveLength(3);
	// Back to front: the open lid, the box, the closed lid.
	expect(images.map((image) => image.match(/box(?:-lid(?:-open)?)?\.png/)?.[0])).toEqual([
		'box-lid-open.png',
		'box.png',
		'box-lid.png'
	]);
	for (const image of images) {
		expect(image).toMatch(/alt=""/);
		expect(image).toMatch(/width="1200"/);
		expect(image).toMatch(/height="900"/);
	}
	expect(links[0].replace(/<[^>]*>/g, '').trim()).toBe('');
});

it('has no image outside the box link, and no data URL', () => {
	expect(body.match(/<img\b/g)).toHaveLength(3);
	expect(body.replace(/<a\b[\s\S]*?<\/a>/g, '')).not.toContain('<img');
	expect(body).not.toContain('data:');
});
