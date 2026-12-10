/** A rectangle on screen: a `DOMRect` fits. */
export type Box = { left: number; top: number; width: number };

/** Duration of the card's movement out of the box and back in. */
export const cardMotionMs = 450;

/**
 * Frame of the card sliding out of its tab: translation and uniform scale (origin top left) at eased
 * progress `t`, from 0 (on the tab, as wide as the tab) to 1 (at rest).
 */
export const extractFrame = (tab: Box, card: Box, t: number) => {
	const s = tab.width / card.width;
	return {
		x: (tab.left - card.left) * (1 - t),
		y: (tab.top - card.top) * (1 - t),
		scale: s + (1 - s) * t
	};
};

/** No movement under reduced motion or for the card open when the page arrived. */
export const cardMotionDuration = ({
	reducedMotion,
	arrived
}: {
	reducedMotion: boolean;
	arrived: boolean;
}) => (reducedMotion || arrived ? 0 : cardMotionMs);
