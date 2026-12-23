import { expect, it, vi } from 'vitest';
import { outcome } from '../../lib/server/access/test-support.ts';

vi.mock('cloudflare:workers', () => ({ env: {} }));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => undefined }));

it('is 404 in every load and action under /aggiungi for who cannot add', async () => {
	const modules = import.meta.glob<Record<string, unknown>>('./**/+*.server.ts', { eager: true });
	const handlers = Object.values(modules).flatMap(({ load, actions }) =>
		[load, ...Object.values((actions ?? {}) as object)].filter(Boolean)
	) as ((event: unknown) => unknown)[];
	expect(handlers).toHaveLength(6);
	const locals = { user: { id: 2, isOwner: false, canAdd: false } };
	const params = { kind: 'ricetta', step: 'riepilogo', entry: '1', field: 'ingredient' };
	for (const handler of handlers)
		expect(await outcome(() => handler({ locals, params }))).toMatchObject({ status: 404 });
});
