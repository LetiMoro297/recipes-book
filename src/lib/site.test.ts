import { expect, it } from 'vitest';
import { pageTitle, siteName } from './site.ts';

it('titles a page with an en dash and the site name', () => {
	expect(siteName).toBe('Ricettario collaborativo');
	expect(pageTitle('Pagina non trovata')).toBe('Pagina non trovata – Ricettario collaborativo');
});
