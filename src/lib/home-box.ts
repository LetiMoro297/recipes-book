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
