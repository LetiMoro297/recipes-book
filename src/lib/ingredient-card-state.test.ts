import { expect, it } from 'vitest';
import { hasRoom } from './ingredient-card-state.svelte.ts';

it.each([
	[1088, 32, true],
	[1087, 32, false],
	[1248, 42, true],
	[1247, 42, false]
])('at %i px with a content of %irem there is room: %s', (viewport, content, room) => {
	expect(hasRoom(viewport, content, 16)).toBe(room);
});
