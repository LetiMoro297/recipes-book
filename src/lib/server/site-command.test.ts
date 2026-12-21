import { describe, expect, it } from 'vitest';
import { resolveBrowser, siteOrigin, siteUrl } from './site-command.ts';

describe('resolveBrowser', () => {
	it('defaults to Chrome', () => {
		expect(resolveBrowser()).toEqual({ app: 'Google Chrome' });
	});

	it('ignores case', () => {
		expect(resolveBrowser('Firefox')).toEqual({ app: 'Firefox' });
		expect(resolveBrowser('EDGE')).toEqual({ app: 'Microsoft Edge' });
	});

	it('warns about an unknown name, listing the known ones', () => {
		const result = resolveBrowser('netscape');
		expect(result).toHaveProperty('warning');
		const { warning } = result as { warning: string };
		expect(warning).toContain('netscape');
		for (const name of ['chrome', 'firefox', 'safari', 'edge', 'brave'])
			expect(warning).toContain(name);
	});
});

describe('siteUrl', () => {
	it('is localhost:3000 by default', () => {
		expect(siteUrl({})).toBe('http://localhost:3000');
	});

	it('uses PORT', () => {
		expect(siteUrl({ PORT: '4000' })).toBe('http://localhost:4000');
	});

	it('uses a specific HOST, loopback included', () => {
		expect(siteUrl({ HOST: '127.0.0.1', PORT: '4000' })).toBe('http://127.0.0.1:4000');
		expect(siteUrl({ HOST: '192.168.1.5' })).toBe('http://192.168.1.5:3000');
	});

	it('uses localhost for a wildcard HOST', () => {
		expect(siteUrl({ HOST: '0.0.0.0' })).toBe('http://localhost:3000');
		expect(siteUrl({ HOST: '::' })).toBe('http://localhost:3000');
	});
});

it('gives the origin of the form posts: ORIGIN if set, else localhost at PORT', () => {
	expect(siteOrigin({})).toBe('http://localhost:3000');
	expect(siteOrigin({ PORT: '4000' })).toBe('http://localhost:4000');
	expect(siteOrigin({ ORIGIN: 'http://pc.local:4000', PORT: '4000' })).toBe('http://pc.local:4000');
});
