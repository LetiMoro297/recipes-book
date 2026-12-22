import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BackButton from './BackButton.svelte';

const html = (href?: string) =>
	render(BackButton, { props: { href } })
		.body.replace(/<!--.*?-->/g, '')
		.replace(/ ?class="svelte-\w+"/g, '');

describe('back button', () => {
	it('is a link to its target named "Indietro", holding one drawn arrow hidden from assistive technology', () => {
		const link = html('/schedario');
		expect(link).toMatch(/^<a href="\/schedario" aria-label="Indietro"><svg /);
		expect(link).toContain('aria-hidden="true"');
		expect(link).toContain('fill="none"');
		expect(link).toContain('stroke="currentColor"');
		expect(link.match(/<path/g)).toHaveLength(1);
		expect(link).toMatch(/<\/svg><\/a>$/);
		expect(link).not.toContain('←');
		expect(link).not.toContain('<img');
	});

	it('without a target is not a link and is marked disabled', () => {
		const faded = html();
		expect(faded).toMatch(/^<a aria-label="Indietro" aria-disabled="true"><svg /);
		expect(faded).not.toContain('href');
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
