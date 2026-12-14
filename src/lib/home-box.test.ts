import { expect, it } from 'vitest';
import { boxClick } from './home-box.ts';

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
