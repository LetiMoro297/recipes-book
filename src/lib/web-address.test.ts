import { expect, it } from 'vitest';
import { isWebAddress } from './web-address.ts';

it('accepts only absolute http and https addresses with a host and no spaces', () => {
	for (const ok of [
		' https://www.example.com/a?b=4  ',
		'http://example.com',
		'HTTPS://example.com'
	])
		expect(isWebAddress(ok), ok).toBe(true);
	for (const wrong of [
		'example.com',
		'javascript:alert(1)',
		'mailto:a@example.com',
		'https://',
		'https:///path',
		'http:example.com',
		'https://example.com/a b',
		'https://exa<mple.com'
	])
		expect(isWebAddress(wrong), wrong).toBe(false);
});
