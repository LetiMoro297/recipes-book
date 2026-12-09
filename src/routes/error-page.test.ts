import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ status: 404 }));
vi.mock('$app/state', () => ({ page: state }));

const html = async (status: number) => {
	state.status = status;
	const { default: ErrorPage } = await import('./+error.svelte');
	const { body, head } = render(ErrorPage);
	return { body, head };
};

describe('error page', () => {
	it('says in Italian that the page was not found, with a link to the home', async () => {
		const { body, head } = await html(404);
		expect(body).toContain('Pagina non trovata');
		expect(body).toContain('href="/"');
		expect(head).toContain('Pagina non trovata – Ricettario collaborativo');
	});

	it('shows the status and a generic message for any other error', async () => {
		const { body } = await html(500);
		expect(body).toContain('Qualcosa è andato storto.');
		expect(body).toContain('500');
		expect(body).toContain('href="/"');
	});
});
