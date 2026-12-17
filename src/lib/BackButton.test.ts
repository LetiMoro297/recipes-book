import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
const { default: BackButton } = await import('./BackButton.svelte');

describe('back button', () => {
	it('is a link to the home named "Indietro", holding one drawn arrow hidden from assistive technology', () => {
		const html = render(BackButton)
			.body.replace(/<!--.*?-->/g, '')
			.replace(/ ?class="svelte-\w+"/g, '');
		expect(html).toMatch(/^<a href="\/" aria-label="Indietro"><svg /);
		expect(html).toContain('aria-hidden="true"');
		expect(html).toContain('fill="none"');
		expect(html).toContain('stroke="currentColor"');
		expect(html.match(/<path/g)).toHaveLength(1);
		expect(html).toMatch(/<\/svg><\/a>$/);
		expect(html).not.toContain('←');
		expect(html).not.toContain('<img');
	});

	it('is fixed at the bottom right, in the paper and ink colours with the accent focus', () => {
		const style = readFileSync('src/lib/BackButton.svelte', 'utf8');
		for (const rule of [
			'position: fixed',
			'var(--color-paper)',
			'var(--color-ink)',
			'var(--color-accent)',
			'3.5rem',
			'2.25rem'
		])
			expect(style, rule).toContain(rule);
		expect(style).not.toMatch(/#[0-9a-f]{3,8}\b/i);
		expect(style).not.toContain('←');
	});
});
