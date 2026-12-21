import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readContent } from './read.ts';
import { expectErrors, project } from './test-support.ts';

const read = (files: Parameters<typeof project>[0] = {}) => {
	const { contentPath, photosPath, photosInboxPath, root } = project(files);
	return {
		...readContent(contentPath, photosPath, photosInboxPath),
		contentPath,
		photosPath,
		photosInboxPath,
		root
	};
};

describe('readContent', () => {
	it('reads the lists, the recipes and the ingredients without errors', () => {
		const { snapshot, errors, contentPath } = read();
		expect(errors).toEqual([]);
		expect(Object.keys(snapshot.lists).sort()).toEqual(['categories', 'courses', 'tools', 'units']);
		expect(snapshot.recipes.map((r) => [r.id, r.path])).toEqual([
			['pasta', join(contentPath, 'recipes/pasta.yaml')]
		]);
		expect(snapshot.ingredients.map((i) => i.id)).toEqual(['pomodoro']);
		expect(snapshot.recipes[0].text).toContain('title: Pasta');
	});

	it('reads only the lists, recipes and ingredients: templates are ignored', () => {
		const { snapshot, errors } = read({ 'content/templates/recipe.yaml': 'not: read' });
		expect(errors).toEqual([]);
		expect(snapshot.recipes).toHaveLength(1);
	});

	it('reports a file that does not end in .yaml', () => {
		const { errors, contentPath } = read({
			'content/recipes/torta.yml': 'a: 1',
			'content/recipes/note.txt': ''
		});
		expectErrors(
			errors,
			[join(contentPath, 'recipes/note.txt'), undefined, '.yaml'],
			[join(contentPath, 'recipes/torta.yml'), undefined, '.yaml']
		);
	});

	it.each(["Spaghetti all'aglio.yaml", 'crème-brûlée.yaml', 'Torta.yaml'])(
		'reports the invalid id %s',
		(name) => {
			const { errors, contentPath } = read({ [`content/ingredients/${name}`]: 'a: 1' });
			expectErrors(errors, [
				join(contentPath, 'ingredients', name),
				undefined,
				'lowercase letters a-z'
			]);
		}
	);

	it('ignores hidden entries', () => {
		const { errors, snapshot } = read({
			'content/recipes/.DS_Store': '',
			'content/recipes/.gitkeep': '',
			'photos/recipes/.DS_Store': ''
		});
		expect(errors).toEqual([]);
		expect(snapshot.photos.recipes).toEqual([]);
	});

	it('reports a folder in recipes/', () => {
		const { errors, contentPath } = read();
		mkdirSync(join(contentPath, 'recipes/bozze'));
		const again = readContent(contentPath, join(contentPath, 'no-photos'), join(contentPath, 'no-inbox'));
		expectErrors(again.errors, [join(contentPath, 'recipes/bozze'), undefined, 'not a file']);
		expect(errors).toEqual([]);
	});

	it('accepts missing recipes/ and ingredients/ folders', () => {
		const { contentPath, photosPath, photosInboxPath } = project();
		rmSync(join(contentPath, 'recipes'), { recursive: true });
		rmSync(join(contentPath, 'ingredients'), { recursive: true });
		const { errors, snapshot } = readContent(contentPath, photosPath, photosInboxPath);
		expect(errors).toEqual([]);
		expect([snapshot.recipes, snapshot.ingredients]).toEqual([[], []]);
	});

	it('reports a missing content folder, and nothing else', () => {
		const { root } = project();
		const missing = join(root, 'nope');
		expectErrors(readContent(missing, join(root, 'photos'), join(root, 'inbox')).errors, [
			missing,
			undefined,
			'not found'
		]);
	});

	it('reports a missing list file', () => {
		const { errors, contentPath } = read({ 'content/units.yaml': null });
		expectErrors(errors, [join(contentPath, 'units.yaml'), undefined, 'not found']);
	});

	it('lists the photos by kind and keeps their names', () => {
		const { snapshot } = read({
			'photos/recipes/pasta.JPG': '',
			'photos/ingredients/pomodoro.webp': ''
		});
		expect(snapshot.photos.recipes).toEqual(['pasta.JPG']);
		expect(snapshot.photos.ingredients).toEqual(['pomodoro.webp']);
	});

	it('treats a missing photos folder as no photo', () => {
		const { errors, snapshot } = read();
		expect(errors).toEqual([]);
		expect(snapshot.photos.recipes).toEqual([]);
	});

	it('reports a folder inside a photo folder', () => {
		const { errors, photosPath } = read({ 'photos/recipes/album/a.jpg': '' });
		expectErrors(errors, [join(photosPath, 'recipes/album'), undefined, 'folders are not allowed']);
	});

	it('lists the inbox photos apart from the photos folder', () => {
		const { snapshot, errors } = read({
			'inbox/recipes/pasta.JPG': '',
			'inbox/ingredients/pomodoro.png': ''
		});
		expect(errors).toEqual([]);
		expect(snapshot.inbox.recipes).toEqual(['pasta.JPG']);
		expect(snapshot.inbox.ingredients).toEqual(['pomodoro.png']);
		expect(snapshot.photos.recipes).toEqual([]);
	});

	it('treats a missing inbox as no photo', () => {
		const { errors, snapshot } = read();
		expect(errors).toEqual([]);
		expect(snapshot.inbox.recipes).toEqual([]);
	});

	it('reports a folder inside the inbox and an entry directly in it', () => {
		const { errors, photosInboxPath } = read({
			'inbox/recipes/album/a.jpg': '',
			'inbox/lasagne.jpg': ''
		});
		expectErrors(
			errors,
			[join(photosInboxPath, 'lasagne.jpg'), undefined, 'recipes/ or ingredients/'],
			[join(photosInboxPath, 'recipes/album'), undefined, 'folders are not allowed']
		);
	});

	it('reports an entry directly in the photos folder', () => {
		const { errors, photosPath } = read({ 'photos/lasagne.jpg': '', 'photos/altro/x.jpg': '' });
		expectErrors(
			errors,
			[join(photosPath, 'altro'), undefined, 'recipes/ or ingredients/'],
			[join(photosPath, 'lasagne.jpg'), undefined, 'recipes/ or ingredients/']
		);
	});
});
