import { describe, expect, it } from 'vitest';
import { cardMotionDuration, extractFrame } from './card-motion.ts';

describe('extractFrame', () => {
	const tab = { left: 100, top: 600, width: 160 };
	const card = { left: 400, top: 100, width: 512 };

	it('starts on the tab and ends at rest', () => {
		expect(extractFrame(tab, card, 0)).toEqual({ x: -300, y: 500, scale: 0.3125 });
		expect(extractFrame(tab, card, 0.5)).toEqual({ x: -150, y: 250, scale: 0.65625 });
		const end = extractFrame(tab, card, 1);
		expect(end.x).toBeCloseTo(0); // -0 here
		expect(end.y).toBeCloseTo(0);
		expect(end.scale).toBe(1);
	});

	it('scales above 1 for a tab wider than the card', () => {
		const wide = { left: 0, top: 0, width: 1024 };
		expect(extractFrame(wide, card, 0).scale).toBe(2);
		expect(extractFrame(wide, card, 0.5).scale).toBe(1.5);
	});
});

describe('cardMotionDuration', () => {
	it('moves only a card opened after the page is shown, without reduced motion', () => {
		expect(cardMotionDuration({ reducedMotion: false, arrived: false })).toBe(450);
		expect(cardMotionDuration({ reducedMotion: false, arrived: true })).toBe(0);
		expect(cardMotionDuration({ reducedMotion: true, arrived: false })).toBe(0);
		expect(cardMotionDuration({ reducedMotion: true, arrived: true })).toBe(0);
	});
});
