import { join } from 'node:path';
import { expect, it } from 'vitest';
import { project } from '../content/test-support.ts';
import { readExisting } from './existing.ts';

it('reads the lists and files as the import does, photos left out', () => {
	const { contentPath } = project({
		'photos/recipes/nobody.txt': 'not a photo',
		'inbox/stray.jpg': 'misplaced'
	});
	const { snapshot, errors } = readExisting(contentPath);
	expect(errors).toEqual([]);
	expect(Object.keys(snapshot.lists).sort()).toEqual(['categories', 'courses', 'tools', 'units']);
	expect(snapshot.recipes.map((s) => s.id)).toEqual(['pasta']);
	expect(snapshot.ingredients.map((s) => s.path)).toEqual([
		join(contentPath, 'ingredients/pomodoro.yaml')
	]);
	expect(snapshot.photos.recipes).toEqual([]);
	expect(snapshot.inbox.recipes).toEqual([]);
});

it('reports a missing content folder', () => {
	const { root } = project();
	const contentPath = join(root, 'missing');
	expect(readExisting(contentPath).errors).toEqual([
		{ path: contentPath, message: 'content folder not found' }
	]);
});
