import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
const { default: BackButton } = await import('./BackButton.svelte');

describe('back button', () => {
	it('is a link to the home named "Indietro", with the arrow hidden from assistive technology', () => {
		const html = render(BackButton)
			.body.replace(/<!--.*?-->/g, '')
			.replace(/ ?class="svelte-\w+"/g, '');
		expect(html).toBe('<a href="/" aria-label="Indietro"><span aria-hidden="true">←</span></a>');
	});

	it('is fixed at the bottom right, in the paper and ink colours with the accent focus', () => {
		const style = readFileSync('src/lib/BackButton.svelte', 'utf8');
		for (const rule of [
			'position: fixed',
			'var(--color-paper)',
			'var(--color-ink)',
			'var(--color-accent)'
		])
			expect(style, rule).toContain(rule);
		expect(style).not.toMatch(/#[0-9a-f]{3,8}\b/i);
	});
});
