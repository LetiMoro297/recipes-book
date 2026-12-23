import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { expect, it, onTestFinished, vi } from 'vitest';

const beforeNavigate = vi.hoisted(() => vi.fn());
vi.mock('$app/navigation', () => ({ beforeNavigate, goto: vi.fn() }));
const { default: Page } = await import('./+page.svelte');

const show = (canAdd: boolean) => render(Page, { props: { data: { canAdd } } as never }).body;
const body = show(true);
// Read now: the calls of a mock are cleared before each test.
const [[leave]] = beforeNavigate.mock.calls;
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

it('has the box link, named and without visible text, as the first of two links', () => {
	const links = body.match(/<a\b[^>]*>[\s\S]*?<\/a>/g)!;
	expect(links).toHaveLength(2);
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

it('has the add button after the box link, named "Aggiungi"', () => {
	const add = body.match(/<a\b[^>]*>[\s\S]*?<\/a>/g)![1].replace(/<!--.*?-->/g, '');
	expect(add).toMatch(/href="\/aggiungi"/);
	expect(add).not.toContain('aria-label');
	expect(add).toMatch(/<span aria-hidden="true"[^>]*>\+<\/span> Aggiungi<\/a>$/);
});

it('has no add button for who cannot add', () => {
	const read = show(false);
	expect(read).toContain('href="/schedario"');
	expect(read).not.toContain('href="/aggiungi"');
});

it('fixes the add button at the bottom left, in the palette', () => {
	const source = readFileSync(new URL('./+page.svelte', import.meta.url), 'utf8');
	const rules = source.match(/\.add(:focus-visible)? \{[^}]*\}/g)!;
	expect(rules).toHaveLength(2);
	const [base, focus] = rules;
	for (const declaration of [
		'position: fixed;',
		'left: 1rem;',
		'bottom: 1rem;',
		'min-height: 3.5rem;',
		'background: var(--color-paper);',
		'color: var(--color-ink);'
	])
		expect(base).toContain(declaration);
	expect(base).not.toContain('z-index');
	expect(focus).toContain('outline: 2px solid var(--color-accent);');
	expect(rules.join()).not.toMatch(/#[0-9a-f]{3}|rgba?\(|hsla?\(/i);
});

it('resets the box when the home is left, not on the goto of the opening', () => {
	const cancel = vi.fn();
	const style = { overflow: 'hidden' };
	onTestFinished(() => void vi.unstubAllGlobals());
	vi.stubGlobal('document', {
		getAnimations: () => [{ cancel }],
		documentElement: { style }
	});

	leave({ type: 'goto' });
	expect(cancel).not.toHaveBeenCalled();
	expect(style.overflow).toBe('hidden');

	leave({ type: 'link' });
	expect(cancel).toHaveBeenCalledOnce();
	expect(style.overflow).toBe('');
});

it('has no image outside the box link, and no data URL', () => {
	expect(body.match(/<img\b/g)).toHaveLength(3);
	expect(body.replace(/<a\b[\s\S]*?<\/a>/g, '')).not.toContain('<img');
	expect(body).not.toContain('data:');
});
