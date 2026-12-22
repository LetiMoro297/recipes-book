import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createDb } from '../db/index.ts';
import { tempDir } from '../db/temp-dir.ts';
import { ingredientWith, project, recipeWith } from './test-support.ts';

const run = (files: Parameters<typeof project>[0]) => {
	const dirs = project(files);
	const databasePath = join(tempDir(), 'app.db');
	const { status, stdout, stderr } = spawnSync('node', ['scripts/import-content.ts'], {
		encoding: 'utf8',
		env: {
			...process.env,
			DATABASE_PATH: databasePath,
			CONTENT_PATH: dirs.contentPath,
			PHOTOS_PATH: dirs.photosPath,
			PHOTOS_INBOX_PATH: dirs.photosInboxPath
		}
	});
	const count = (table: string) => {
		const db = createDb(databasePath);
		const row = db.$client.prepare(`select count(*) as n from ${table}`).get() as { n: number };
		db.$client.close();
		return row.n;
	};
	return { status, stdout, stderr, count };
};

describe('node scripts/import-content.ts', () => {
	it('migrates a new database, imports and says how much', () => {
		const r = run({
			'content/recipes/pizza.yaml': recipeWith('title: Pizza'),
			'content/ingredients/basilico.yaml': ingredientWith('name: Basilico'),
			'content/ingredients/uova.yaml': ingredientWith('name: Uova')
		});
		expect(r.status).toBe(0);
		expect(r.stdout).toContain('2 recipes and 3 ingredients');
		expect(r.count('recipe')).toBe(2);
		expect(r.count('ingredient')).toBe(3);
	});

	it('fails with every error on the standard error and imports nothing', () => {
		const r = run({
			'content/recipes/pasta.yaml': recipeWith('course: primi'),
			'content/ingredients/pomodoro.yaml': ingredientWith('cost: cheap')
		});
		expect(r.status).not.toBe(0);
		expect(r.stderr).toContain('pasta.yaml:6: course has unknown id');
		expect(r.stderr).toContain('pomodoro.yaml:3: cost must be one of');
		expect(r.stderr).toContain('2 errors: the database was not changed.');
		expect(r.count('recipe')).toBe(0);
	});
});
