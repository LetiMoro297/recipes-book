import { expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ photo: undefined as Uint8Array | undefined }));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => undefined }));
vi.mock('../../lib/server/photos.ts', async (original) => ({
	...(await original<object>()),
	findPhoto: async () => state.photo
}));
const { GET } = await import('./[section=section]/[id]/+server.ts');

const get = () => GET({ params: { section: 'ricette', id: 'pasta' } } as never);

it('serves the stored bytes with their headers', async () => {
	state.photo = new Uint8Array([0, 255, 128, 10]);
	const response = await get();
	expect(response.status).toBe(200);
	expect(new Uint8Array(await response.arrayBuffer())).toEqual(state.photo);
	expect(Object.fromEntries(response.headers)).toMatchObject({
		'content-type': 'image/webp',
		'cache-control': 'no-cache',
		'x-content-type-options': 'nosniff'
	});
});

it('is 404 without a photo', async () => {
	state.photo = undefined;
	await expect(get()).rejects.toMatchObject({ status: 404 });
});
