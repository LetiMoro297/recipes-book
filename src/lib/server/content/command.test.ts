import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { openLocalDb } from '../db/local.ts';
import { tempDir } from '../db/temp-dir.ts';
import { dump, ingredientWith, project, recipeWith, rows } from './test-support.ts';

const valid = {
	'content/recipes/pizza.yaml': recipeWith('title: Pizza'),
	'content/ingredients/basilico.yaml': ingredientWith('name: Basilico'),
	'content/ingredients/uova.yaml': ingredientWith('name: Uova'),
	'photos/recipes/pizza.webp': 'x'
};
const invalid = {
	'content/recipes/pasta.yaml': recipeWith('course: primi'),
	'content/ingredients/pomodoro.yaml': ingredientWith('cost: cheap')
};

const importContent = 'node scripts/import-content.ts';
const newState = () => join(tempDir(), 'd1');
/** Runs a command on a content project and a state folder. */
const run = (
	command: string,
	statePath: string,
	dirs: { contentPath: string; photosPath: string }
) =>
	spawnSync('sh', ['-c', command], {
		encoding: 'utf8',
		env: {
			...process.env,
			D1_STATE_PATH: statePath,
			CONTENT_PATH: dirs.contentPath,
			PHOTOS_PATH: dirs.photosPath
		}
	});
/** Reads the database of a state folder between two commands. */
async function inDb<T>(statePath: string, read: (db: Parameters<typeof dump>[0]) => Promise<T>) {
	const { db, close } = await openLocalDb(statePath);
	try {
		return await read(db);
	} finally {
		await close();
	}
}
const ids = (statePath: string) =>
	inDb(statePath, async (db) =>
		(await rows(db, 'select id from recipe order by id')).map((r) => r.id)
	);
/** Every file under a folder with its bytes and modification time. */
const files = (root: string) =>
	readdirSync(root, { recursive: true, encoding: 'utf8' })
		.map((name) => join(root, name))
		.filter((path) => statSync(path).isFile())
		.map((path) => [path, readFileSync(path, 'utf8'), statSync(path).mtimeMs]);

describe('node scripts/import-content.ts', { timeout: 60_000 }, () => {
	it('loads a new database once, says how much and changes no file', async () => {
		const state = newState();
		const dirs = project(valid);
		const before = files(dirs.root);
		const first = run(importContent, state, dirs);
		expect(first.status, first.stderr).toBe(0);
		expect(first.stdout).toContain('2 recipes and 3 ingredients');
		expect(files(dirs.root)).toEqual(before);
		const content = await inDb(state, dump);
		expect(content.recipe).toHaveLength(2);

		const second = run(importContent, state, project(invalid));
		expect(second.status, second.stderr).toBe(0);
		expect(second.stdout).toContain('already loaded');
		expect(await inDb(state, dump)).toEqual(content);
	});

	it('fails with every error on the standard error and imports nothing', async () => {
		const state = newState();
		const r = run(importContent, state, project(invalid));
		expect(r.status).not.toBe(0);
		expect(r.stderr).toContain('pasta.yaml:6: course has unknown id');
		expect(r.stderr).toContain('pomodoro.yaml:3: cost must be one of');
		expect(r.stderr).toContain('2 errors: the database was not changed.');
		expect(await ids(state)).toEqual([]);
	});
});

describe('npm run data:update', { timeout: 60_000 }, () => {
	it('loads valid content, then keeps a row added later', async () => {
		const state = newState();
		const dirs = project(valid);
		expect(run('npm run data:update', state, dirs).status).toBe(0);
		expect(await ids(state)).toEqual(['pasta', 'pizza']);
		await inDb(state, (db) =>
			rows(
				db,
				"insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id) values ('mia', 'Mia', 'x', 1, 1, 1, 'primo')"
			)
		);
		const before = await inDb(state, dump);
		expect(run('npm run data:update', state, dirs).status).toBe(0);
		expect(await inDb(state, dump)).toEqual(before);
	});

	it('goes on without the content when it is invalid', async () => {
		const state = newState();
		const r = run('npm run data:update', state, project(invalid));
		expect(r.status).toBe(0);
		expect(r.stderr).toContain('course has unknown id');
		expect(r.stderr).toContain('the site goes on without the content');
		expect(await ids(state)).toEqual([]);
	});

	it('stops before the import when a migration fails', async () => {
		const state = newState();
		await inDb(state, (db) => rows(db, 'create table recipe (id text)'));
		const r = run('npm run data:update', state, project(valid));
		expect(r.status).not.toBe(0);
		expect(r.stdout).not.toContain('Content imported');
	});
});
