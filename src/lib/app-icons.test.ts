import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const icons = [
	{ name: 'icon-192.png', size: 192 },
	{ name: 'icon-512.png', size: 512 },
	{ name: 'icon-maskable-512.png', size: 512 }
];

const read = (name: string) => readFileSync(new URL(`../../static/icons/${name}`, import.meta.url));

/** Raw RGB pixels of an icon. */
async function pixels(name: string) {
	const { data, info } = await sharp(read(name)).removeAlpha().raw().toBuffer({
		resolveWithObject: true
	});
	return { data, size: info.width };
}

/** The chunk types of a PNG file, in order. */
function chunkTypes(png: Buffer) {
	const types: string[] = [];
	for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at)) {
		types.push(png.toString('ascii', at + 4, at + 8));
	}
	return types;
}

describe.each(icons)('$name', ({ name, size }) => {
	it('is a small, opaque, indexed PNG of the declared size', () => {
		const png = read(name);
		expect([png.readUInt32BE(16), png.readUInt32BE(20), png[24], png[25]]).toEqual([
			size,
			size,
			8,
			3
		]);
		expect(chunkTypes(png)).not.toContain('tRNS');
		expect(png.length).toBeLessThanOrEqual(20 * 1024);
	});

	it('draws something in its centre', async () => {
		const { data } = await pixels(name);
		const corner = data.subarray(0, 3);
		const from = Math.round(size * 0.3);
		const to = size - from;
		let different = 0;
		for (let y = from; y < to; y++) {
			for (let x = from; x < to; x++) {
				const at = (y * size + x) * 3;
				if (data.compare(corner, 0, 3, at, at + 3) !== 0) different++;
			}
		}
		expect(different / (to - from) ** 2).toBeGreaterThanOrEqual(0.25);
	});
});

it('keeps the maskable chest inside the safe zone', async () => {
	const { data, size } = await pixels('icon-maskable-512.png');
	const paper = [0xfb, 0xf3, 0xe2];
	expect([...data.subarray(0, 3)].map((v, i) => Math.abs(v - paper[i]))).toSatisfy((d: number[]) =>
		d.every((v) => v <= 3)
	);
	const centre = (size - 1) / 2;
	let outside = 0;
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			if (Math.hypot(x - centre, y - centre) <= 205) continue;
			const at = (y * size + x) * 3;
			if (data.compare(data, 0, 3, at, at + 3) !== 0) outside++;
		}
	}
	expect(outside).toBe(0);
});
