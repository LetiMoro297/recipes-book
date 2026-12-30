import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ url: new URL('http://localhost/') }));
vi.mock('$app/state', () => ({ page: state }));
vi.mock('$app/navigation', () => ({ afterNavigate: vi.fn() }));
const { default: SiteMenu } = await import('./SiteMenu.svelte');

/** The rendered menu at `path`, without comments and the scoping classes of Svelte. */
const html = (path: string, isOwner = false) => {
	state.url = new URL(`http://localhost${path}`);
	return render(SiteMenu, { props: { isOwner } })
		.body.replace(/<!--.*?-->/g, '')
		.replace(/ ?class="svelte-\w+"/g, '');
};
const current = (body: string) => all(body, /<a [^>]*aria-current="page"[^>]*>([^<]*)</g);
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]);

describe('site menu', () => {
	it('renders the button, then the drawer with close button and entries in order', () => {
		const body = html('/');
		const parts = [
			'<button type="button" aria-label="Menu" popovertarget="site-menu"><span aria-hidden="true">☰</span></button>',
			'<nav id="site-menu" popover="" aria-label="Menu">',
			'<button type="button" aria-label="Chiudi il menu" popovertarget="site-menu" popovertargetaction="hide"><span aria-hidden="true">✕</span></button>',
			'<a href="/schedario">Ricette</a>',
			'<a href="/ingredienti">Ingredienti</a>',
			'<form method="post" action="/esci"><button>Esci</button></form>',
			'</nav>'
		];
		const positions = parts.map((p) => body.indexOf(p));
		expect(
			positions.every((p) => p >= 0),
			body
		).toBe(true);
		expect(positions).toEqual([...positions].sort((a, b) => a - b));
		expect(body).not.toContain('aria-expanded');
		expect(all(body, /<a href="([^"]*)"/g)).toEqual(['/schedario', '/ingredienti']);
	});

	it('has the management links after the other links for the owner only', () => {
		const body = html('/utenti', true);
		expect(all(body, /<a href="([^"]*)"/g)).toEqual([
			'/schedario',
			'/ingredienti',
			'/gestione',
			'/utenti'
		]);
		expect(body).toContain('>Gestione elenchi</a>');
		expect(current(body)).toEqual(['Gestione utenti']);
		expect(body.indexOf('Gestione utenti')).toBeLessThan(body.indexOf('Esci'));
	});

	it('marks the entry of the current page', () => {
		expect(current(html('/schedario'))).toEqual(['Ricette']);
		expect(current(html('/ingredienti'))).toEqual(['Ingredienti']);
		expect(html('/aggiungi')).not.toContain('aria-current');
		expect(html('/aggiungi/ricetta/title')).not.toContain('aria-current');
		expect(html('/')).not.toContain('aria-current');
	});
});
