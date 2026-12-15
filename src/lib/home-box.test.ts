import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { boxClick, canvas, hingeY, opening, zoomTarget } from './home-box.ts';

const primary = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
const idle = { reducedMotion: false, opening: false };

it('decides each click', () => {
	expect([
		boxClick(primary, idle),
		boxClick(primary, { ...idle, opening: true }),
		boxClick({ ...primary, ctrlKey: true }, idle),
		boxClick({ ...primary, metaKey: true }, idle),
		boxClick({ ...primary, shiftKey: true }, idle),
		boxClick({ ...primary, altKey: true }, idle),
		boxClick({ ...primary, button: 1 }, idle),
		boxClick(primary, { ...idle, reducedMotion: true })
	]).toEqual(['animate', 'ignore', 'follow', 'follow', 'follow', 'follow', 'follow', 'follow']);
});

it('ignores a modified click while opening', () => {
	expect(boxClick({ ...primary, metaKey: true }, { ...idle, opening: true })).toBe('ignore');
});

it('zooms on the centre of the opening until it fills the viewport', () => {
	const box = { width: 384, height: 288 };
	const wide = zoomTarget(box, { width: 1280, height: 800 });
	const flat = zoomTarget(box, { width: 3000, height: 200 });
	expect([wide.x, wide.y, flat.x, flat.y]).toEqual([192, 110.4, 192, 110.4]);
	expect(wide.scale).toBeCloseTo(27.78, 2);
	expect(flat.scale).toBeCloseTo(10.42, 2);
});

it('writes the geometry once', () => {
	expect(canvas).toEqual({ width: 1200, height: 900 });
	expect(hingeY).toBe(300);
	expect(opening).toEqual({ x: 150, y: 300, width: 900, height: 90 });
});

it.each(['box.png', 'box-lid.png', 'box-lid-open.png'])('%s is a 1200 × 900 RGBA PNG', (name) => {
	const file = readFileSync(`src/lib/assets/home/${name}`);
	expect(file.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
	expect(file.subarray(12, 16).toString()).toBe('IHDR');
	expect([file.readUInt32BE(16), file.readUInt32BE(20), file[24], file[25]]).toEqual([
		1200, 900, 8, 6
	]);
});
