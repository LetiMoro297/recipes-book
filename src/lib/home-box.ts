/** How long the lid takes to open, in milliseconds. */
export const lidMs = 500;
/** How long the zoom into the open box takes, in milliseconds. */
export const zoomMs = 700;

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
	state: { reducedMotion: boolean; opening: boolean }
): 'animate' | 'follow' | 'ignore' => {
	if (state.opening) return 'ignore';
	if (click.button !== 0 || click.ctrlKey || click.metaKey || click.shiftKey || click.altKey)
		return 'follow';
	return state.reducedMotion ? 'follow' : 'animate';
};

/*
 * Geometry of the box drawing (src/lib/assets/home/*.png, px on the canvas). The drawings follow it:
 * replacing them with drawings that do needs no change here. The hinge also appears in the page's CSS.
 */
export const canvas = { width: 1200, height: 900 };
/** Where the closed lid is hinged (its dome may rise above it) and the bottom edge of the open lid. */
export const hingeY = 300;
/** The top edge of the closed lid's dome: it stays still while the lid collapses onto it (tolerance ±10). */
export const lidTopY = 140;
/** When each lid moves, as fractions of `lidMs`: they overlap, so the lid is never missing. */
export const lidPhases = { closed: { from: 0, to: 0.6 }, open: { from: 0.3, to: 1 } };
/** The opening of the box, covered by the closed lid: the zoom aims at it. */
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
