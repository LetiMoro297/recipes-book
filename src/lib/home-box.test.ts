import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import {
	boxClick,
	canvas,
	hinge,
	isBackPending,
	lidAngles,
	lidMotion,
	lidMs,
	lidOpenAngle,
	lidTopY,
	opening,
	openLidTop,
	zoomMs,
	zoomTarget
} from './home-box.ts';

const primary = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
const idle = { reducedMotion: false, opening: false, backPending: false };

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

it('follows the link, with no opening, while a Back is pending', () => {
	expect(boxClick(primary, { ...idle, backPending: true })).toBe('follow');
});

it('tells whether a Back is pending', () => {
	expect([
		isBackPending(null, '/'),
		isBackPending('link', '/'),
		isBackPending('popstate', '/ingredienti'),
		isBackPending('popstate', '/'),
		isBackPending('link', '/ingredienti')
	]).toEqual([false, false, true, true, true]);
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

it('opens the lid in 1 s and zooms in 1.2 s', () => {
	expect([lidMs, zoomMs]).toEqual([1000, 1200]);
});

it('writes the geometry once', () => {
	expect(canvas).toEqual({ width: 1200, height: 900 });
	expect(hinge).toEqual({ x: 200, y: 300, width: 800 });
	expect(lidTopY).toBe(140);
	expect(opening).toEqual({ x: 150, y: 300, width: 900, height: 90 });
	expect(openLidTop).toEqual({ x: 233, y: 58, width: 734 });
});

const fullSize = { width: 1200, height: 900 };

/** Where a CSS `matrix3d` with origin at the top left moves a point of the page. */
const move = (transform: string, x: number, y: number) => {
	const m = transform.slice('matrix3d('.length, -1).split(',').map(Number);
	const [px, py, w] = [0, 1, 3].map((row) => m[row] * x + m[row + 4] * y + m[row + 12]);
	expect(w).toBeGreaterThan(0);
	return [px / w, py / w];
};
const expectNear = (actual: number[], expected: number[], tolerance: number) =>
	actual.forEach((value, i) =>
		expect(Math.abs(value - expected[i])).toBeLessThanOrEqual(tolerance)
	);

it('starts and ends the lid motion on the drawings', () => {
	expect(lidOpenAngle).toBeCloseTo(144, 0);
	const closed = lidMotion(0, fullSize).closed.transform;
	const open = lidMotion(lidOpenAngle, fullSize).open.transform;
	for (const [x, y] of [
		[0, 0],
		[1200, 0],
		[150, 390],
		[600, 140],
		[233, 58],
		[1200, 900]
	]) {
		expectNear(move(closed, x, y), [x, y], 0.01);
		expectNear(move(open, x, y), [x, y], 0.01);
	}
});

it.each([
	[30, 157, 189],
	[60, 177, 32],
	[90, 200, -39],
	[120, 221, -16]
])('at %i° joins both lids along the front edge and keeps the hinge still', (angle, x, y) => {
	const { closed, open } = lidMotion(angle, fullSize);
	const outside = move(closed.transform, 150, 390);
	const inside = move(open.transform, 233, 58);
	expectNear(outside, [x, y], 1);
	expectNear(inside, [x, y], 1);
	expectNear(outside, inside, 1);
	expectNear(move(open.transform, 200, 300), [200, 300], 0.01);
	expectNear(move(open.transform, 1000, 300), [1000, 300], 0.01);
});

it('shows only the sides of the lid that face the viewer', () => {
	const sides = [0, 10, 20, 50, 60, 90, lidOpenAngle].map((angle) => lidMotion(angle, fullSize));
	expect(sides.map(({ closed }) => closed.shown)).toEqual([
		true,
		true,
		true,
		true,
		false,
		false,
		false
	]);
	expect(sides.map(({ open }) => open.shown)).toEqual([false, false, true, true, true, true, true]);
});

it('scales the lid motion with the box', () => {
	const { open } = lidMotion(90, { width: 384, height: 288 });
	expectNear(move(open.transform, 74.56, 18.56), [64, -12.4], 0.1);
});

it('animates through close angles, from closed to open', () => {
	expect(lidAngles[0]).toBe(0);
	expect(lidAngles.at(-1)).toBe(lidOpenAngle);
	lidAngles.slice(1).forEach((angle, i) => {
		expect(angle).toBeGreaterThan(lidAngles[i]);
		expect(angle - lidAngles[i]).toBeLessThanOrEqual(3);
	});
});

/** The chunk types of a PNG file, in order. */
const chunkTypes = (file: Buffer) => {
	const types: string[] = [];
	for (let at = 8; at < file.length; at += 12 + file.readUInt32BE(at))
		types.push(file.subarray(at + 4, at + 8).toString());
	return types;
};

it.each(['box.png', 'box-lid.png', 'box-lid-open.png'])(
	'%s is a 1200 × 900 PNG, RGBA or indexed with transparency',
	(name) => {
		const file = readFileSync(`src/lib/assets/home/${name}`);
		expect(file.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
		expect(file.subarray(12, 16).toString()).toBe('IHDR');
		const [width, height, depth, colourType] = [
			file.readUInt32BE(16),
			file.readUInt32BE(20),
			file[24],
			file[25]
		];
		expect([width, height, depth]).toEqual([1200, 900, 8]);
		expect([6, 3]).toContain(colourType);
		if (colourType === 3) expect(chunkTypes(file)).toContain('tRNS');
	}
);
