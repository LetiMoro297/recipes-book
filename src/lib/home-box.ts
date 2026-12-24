/** How long the lid takes to open, in milliseconds. */
export const lidMs = 1000;
/** How long the zoom into the open box takes, in milliseconds. */
export const zoomMs = 1200;

export type BoxClick = {
	button: number;
	ctrlKey: boolean;
	metaKey: boolean;
	shiftKey: boolean;
	altKey: boolean;
};

/** What a click on the home's box does: run the opening animation, follow the link as is, or nothing. */
export const boxClick = (
	click: BoxClick,
	state: { reducedMotion: boolean; opening: boolean; backPending: boolean }
): 'animate' | 'follow' | 'ignore' => {
	if (state.opening) return 'ignore';
	if (click.button !== 0 || click.ctrlKey || click.metaKey || click.shiftKey || click.altKey)
		return 'follow';
	// A pending Back has already changed the address: superseding it would rewrite the history.
	return state.reducedMotion || state.backPending ? 'follow' : 'animate';
};

/**
 * Whether a browser Back is still pending on the home, from the pending navigation's type and the current
 * path. A link changes the address only when its page shows, a Back at once: another path means a Back,
 * whatever was clicked since. The type covers a Back to another history entry of `/`.
 */
export const isBackPending = (type: string | null, path: string) =>
	type === 'popstate' || path !== '/';

/*
 * Geometry of the box drawing (src/lib/assets/home/*.png, px on the canvas, tolerance ±10). The drawings
 * follow it: replacing them with drawings that do needs no change elsewhere.
 */
export const canvas = { width: 1200, height: 900 };
/** The hinge line: the closed lid's back edge (its dome may hide it) and the open lid's bottom edge. */
export const hinge = { x: 200, y: 300, width: 800 };
/** The top edge of the closed lid's dome. */
export const lidTopY = 140;
/** The open lid's top edge: the front edge of the lid once open. */
export const openLidTop = { x: 233, y: 58, width: 734 };
/** How far the latch sticks out past the front edge of the lid, in both drawings. */
export const latchHeight = 18;
/** The opening of the box, covered by the closed lid, whose front edge is its bottom: the zoom aims at it. */
export const opening = { x: 150, y: 300, width: 900, height: 90 };

/**
 * The point of the box (in its own pixels) to zoom on, the centre of the opening, and the scale at
 * which the opening fills the viewport; `box` is the size of the box on screen.
 */
export const zoomTarget = (
	box: { width: number; height: number },
	viewport: { width: number; height: number }
) => {
	const [kx, ky] = [box.width / canvas.width, box.height / canvas.height];
	return {
		x: kx * (opening.x + opening.width / 2),
		y: ky * (opening.y + opening.height / 2),
		scale: Math.max(viewport.width / (kx * opening.width), viewport.height / (ky * opening.height))
	};
};

/*
 * The lid in 3D. A level pinhole camera, recovered from the drawings, looks at the chest: `y` goes down
 * from the eye, `z` away from it, in canvas px at the front edge. The rim of the box is horizontal, and
 * the lid turns on the hinge line by an angle in degrees, 0 when closed.
 */
type Point = { y: number; z: number };

const eye = (() => {
	const hingeScale = hinge.width / opening.width;
	const frontY = opening.y + opening.height;
	return { x: canvas.width / 2, y: (hinge.y - hingeScale * frontY) / (1 - hingeScale) };
})();
/** How far the rim of the box is below the eye. */
const rimY = opening.y + opening.height - eye.y;

const { openAngle, depth } = (() => {
	// Sizes shrink as 1 / distance: these are distances over the front edge's.
	const hingeDistance = opening.width / hinge.width;
	const topDistance = opening.width / openLidTop.width;
	const angle = Math.acos(1 - (topDistance - 1) / (hingeDistance - 1));
	const rise = rimY - (openLidTop.y - eye.y) * topDistance;
	return { openAngle: angle, depth: rise / Math.sin(angle) };
})();
/** The angle of the lid once open as drawn. */
export const lidOpenAngle = (openAngle * 180) / Math.PI;

/** The distance from the eye to the front edge, where the drawings are at scale 1. */
const frontZ = depth / (opening.width / hinge.width - 1);
const hingeAxis: Point = { y: rimY, z: frontZ + depth };
const front: Point = { y: rimY, z: frontZ };
/** The top of the closed dome, at half depth. */
const crest: Point = {
	y: ((lidTopY - eye.y) * (frontZ + depth / 2)) / frontZ,
	z: frontZ + depth / 2
};
const openFront: Point = {
	y: rimY - depth * Math.sin(openAngle),
	z: hingeAxis.z - depth * Math.cos(openAngle)
};

/**
 * The view of a flat drawing that lies on the plane through `a` and `b` (across the whole width) after
 * turning that plane by `angle` degrees around the hinge: a homography, as a transform from the top left.
 */
const turn = (a: Point, b: Point, angle: number, box: { width: number; height: number }) => {
	const [sin, cos] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
	// The plane is normal · point = 1.
	const offset = a.y * b.z - a.z * b.y;
	const normal = { y: (b.z - a.z) / offset, z: (a.y - b.y) / offset };
	// Turning a point p is R p + shift: on the plane it is (R + shift normalᵀ) p, linear along the eye's rays.
	const shift = {
		y: hingeAxis.y - cos * hingeAxis.y - sin * hingeAxis.z,
		z: hingeAxis.z + sin * hingeAxis.y - cos * hingeAxis.z
	};
	const yy = cos + shift.y * normal.y;
	const yz = sin + shift.y * normal.z;
	const zy = -sin + shift.z * normal.y;
	const zz = cos + shift.z * normal.z;

	// Back to the canvas, then to the size on screen: w = wy y + w0.
	const [kx, ky] = [box.width / canvas.width, box.height / canvas.height];
	const wy = zy / frontZ;
	const w0 = zz - wy * eye.y;
	const matrix = [
		[1, 0, 0, 0],
		[(kx * eye.x * wy) / ky, yy + eye.y * wy, 0, wy / ky],
		[0, 0, 1, 0],
		[kx * eye.x * (w0 - 1), ky * (eye.y * (w0 - yy) + frontZ * yz), 0, w0]
	];
	return {
		transform: `matrix3d(${matrix.flat().join(', ')})`,
		// A plane seen from behind is mirrored.
		shown: yy * zz - yz * zy > 0
	};
};

/**
 * The two drawings of the lid opened by `angle` degrees: the closed lid is its outside, flat from the
 * front edge to the crest, the open lid its inside. `box` is the size of the box on screen; the
 * transforms are in its own pixels, for a transform origin at the top left corner.
 */
export const lidMotion = (angle: number, box: { width: number; height: number }) => ({
	closed: turn(front, crest, angle, box),
	open: turn(hingeAxis, openFront, angle - lidOpenAngle, box)
});

const lidSteps = Math.ceil(lidOpenAngle / 3);
/** The angles to animate through, from closed to open: close, as browsers interpolate only near matrices well. */
export const lidAngles = Array.from(
	{ length: lidSteps + 1 },
	(_, step) => (step / lidSteps) * lidOpenAngle
);

const clip = (top: number, bottom: number) =>
	`inset(${((top - 10) / canvas.height) * 100}% 0 ${(1 - (bottom + 10) / canvas.height) * 100}%)`;
/** Each lid's drawing without the empty canvas around it, which perspective would blow up. */
export const lidClip = {
	closed: clip(lidTopY, opening.y + opening.height + latchHeight),
	open: clip(openLidTop.y - latchHeight, hinge.y)
};
