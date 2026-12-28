import { expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ photo: undefined as Uint8Array | undefined }));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => undefined }));
vi.mock('../../lib/server/photos.ts', async (original) => ({
	...(await original<object>()),
	findPhoto: async () => state.photo
}));
const { GET } = await import('./[section=section]/[id]/+server.ts');

const get = () => GET({ params: { section: 'ricette', id: 'pasta' } } as never);

it.each([
	['image/webp', [0x52, 0x49, 0x46, 0x46, 0, 255]],
	['image/jpeg', [0xff, 0xd8, 0xff, 0xe0, 0, 255]]
])('serves the stored bytes as %s', async (type, bytes) => {
	state.photo = new Uint8Array(bytes);
	const response = await get();
	expect(response.status).toBe(200);
	expect(new Uint8Array(await response.arrayBuffer())).toEqual(state.photo);
	expect(Object.fromEntries(response.headers)).toMatchObject({
		'content-type': type,
		'cache-control': 'no-cache',
		'x-content-type-options': 'nosniff'
	});
});

it('tags a photo by its bytes alone', async () => {
	const tag = async (...bytes: number[]) => {
		state.photo = new Uint8Array(bytes);
		return (await get()).headers.get('etag');
	};
	const first = await tag(1, 2);
	expect(first).toMatch(/^"[^"]+"$/);
	expect(await tag(1, 2)).toBe(first);
	expect(await tag(1, 3)).not.toBe(first);
});

it('is 404 without a photo', async () => {
	state.photo = undefined;
	await expect(get()).rejects.toMatchObject({ status: 404 });
});
