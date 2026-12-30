import { expect, it, vi } from 'vitest';
import { outcome } from '../../lib/server/access/test-support.ts';

vi.mock('cloudflare:workers', () => ({ env: {} }));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => undefined }));

it('is 404 in every load and action under /modifica for who cannot edit', async () => {
	const modules = import.meta.glob<Record<string, unknown>>('./**/+*.server.ts', { eager: true });
	const handlers = Object.values(modules).flatMap(({ load, actions }) =>
		[load, ...Object.values((actions ?? {}) as object)].filter(Boolean)
	) as ((event: unknown) => unknown)[];
	expect(handlers).toHaveLength(5);
	const locals = { user: { id: 2, isOwner: false, canAdd: true, canEdit: false } };
	for (const kind of ['ricetta', 'ingrediente']) {
		const params = { kind, id: 'torta', step: 'riepilogo', entry: '1', field: 'text' };
		for (const handler of handlers)
			expect(await outcome(() => handler({ locals, params }))).toMatchObject({ status: 404 });
	}
});
