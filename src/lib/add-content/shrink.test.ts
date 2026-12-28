import { expect, it, vi } from 'vitest';
import { shrink, targetSize } from './shrink.ts';

it('fits the longest side in 1200 px, never enlarging', () => {
	const sizes = [
		[4000, 3000, 1200, 900],
		[3000, 4000, 900, 1200],
		[1200, 900, 1200, 900],
		[300, 200, 300, 200],
		[5000, 1, 1200, 1]
	];
	for (const [width, height, w, h] of sizes)
		expect(targetSize({ width, height })).toEqual({ width: w, height: h });
});

const file = new File(['original'], 'IMG_1.png', { type: 'image/png' });
const decoded = (width: number, height: number) => ({ width, height, close: vi.fn() });

it('lowers the quality, then the sides, until the photo is light enough', async () => {
	const photo = decoded(4000, 3000);
	const encode = vi.fn(
		async (_photo: unknown, { width }: { width: number; height: number }, quality: number) =>
			new Blob([new Uint8Array(width < 1200 && quality < 0.8 ? 400_000 : 400_001)])
	);
	const result = await shrink(file, async () => photo, encode);
	expect(encode.mock.calls.map(([, size, quality]) => [size.width, size.height, quality])).toEqual([
		[1200, 900, 0.8],
		[1200, 900, 0.6],
		[1200, 900, 0.4],
		[900, 675, 0.8],
		[900, 675, 0.6]
	]);
	expect([result.size, result.type, result.name]).toEqual([400_000, 'image/jpeg', 'IMG_1.png']);
	expect(photo.close).toHaveBeenCalledOnce();
});

it('encodes a small photo again, at its size', async () => {
	const encode = vi.fn(async () => new Blob(['jpeg']));
	const result = await shrink(file, async () => decoded(300, 200), encode);
	expect(await result.text()).toBe('jpeg');
	expect(encode).toHaveBeenCalledExactlyOnceWith(
		expect.anything(),
		{ width: 300, height: 200 },
		0.8
	);
});

it('accepts a file over the upload limit, sending a light one', async () => {
	const huge = new File([new Uint8Array(20_000_000)], 'IMG_2.jpg', { type: 'image/jpeg' });
	const result = await shrink(
		huge,
		async () => decoded(8000, 6000),
		async () => new Blob([new Uint8Array(400_000)])
	);
	expect(result.size).toBe(400_000);
});

it('rejects an unreadable file', async () => {
	const unreadable = async () => {
		throw new Error('unreadable');
	};
	await expect(shrink(file, unreadable, async () => new Blob())).rejects.toThrow('unreadable');
});
