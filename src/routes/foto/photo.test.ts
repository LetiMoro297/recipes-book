import sharp from 'sharp';
import { expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ asset: undefined as string | undefined }));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => undefined }));
vi.mock('../../lib/server/photos.ts', async (original) => ({
	...(await original<object>()),
	findPhoto: () => state.asset
}));
const { set_read_implementation } =
	// @ts-expect-error -- internal: the server sets it at start
	await import('../../../node_modules/@sveltejs/kit/src/runtime/server/internal.js');
set_read_implementation(() => {
	throw new Error('an inlined photo has no file');
});
vi.stubGlobal('__SVELTEKIT_TRACK__', () => {}); // defined by the build
const { GET } = await import('./[section=section]/[id]/+server.ts');

const get = () => GET({ params: { section: 'ricette', id: 'pasta' } } as never);

it('serves a photo so small (under 4 KB) that the build inlines it as a data URL', async () => {
	const bytes = await sharp({
		create: { width: 8, height: 8, channels: 3, background: '#c33' }
	})
		.webp()
		.toBuffer();
	expect(bytes.length).toBeLessThan(4096);
	state.asset = `data:image/webp;base64,${bytes.toString('base64')}`;
	const response = await get();
	expect(response.status).toBe(200);
	expect(Buffer.from(await response.arrayBuffer()).equals(bytes)).toBe(true);
	expect(Object.fromEntries(response.headers)).toMatchObject({
		'content-type': 'image/webp',
		'cache-control': 'no-cache',
		'x-content-type-options': 'nosniff'
	});
});

it('is 404 without a photo', async () => {
	state.asset = undefined;
	await expect(get()).rejects.toMatchObject({ status: 404 });
});
