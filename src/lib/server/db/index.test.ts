import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { recipeStep } from './schema.ts';
import { defaultStatePath } from './local-state.ts';
import { openLocalDb } from './local.ts';
import { runMigrations } from './migrate.ts';
import { tempDir } from './temp-dir.ts';

afterEach(() => vi.unstubAllEnvs());

it('opens the local D1 in a missing folder, with foreign keys enforced', async () => {
	const path = join(tempDir(), 'nested/d1');
	vi.stubEnv('D1_STATE_PATH', path);
	const { db, close } = await openLocalDb();
	try {
		await runMigrations(db);
		expect(existsSync(path)).toBe(true);
		const orphan = db.insert(recipeStep).values({ recipeId: 'nope', position: 0, text: 'x' });
		await expect(orphan).rejects.toMatchObject({
			cause: { message: expect.stringContaining('FOREIGN KEY') }
		});
	} finally {
		await close();
	}
});

it('is in data/d1 unless D1_STATE_PATH is set, and that default is git-ignored', () => {
	vi.stubEnv('D1_STATE_PATH', undefined);
	expect(defaultStatePath()).toBe('data/d1');
	vi.stubEnv('D1_STATE_PATH', 'custom');
	expect(defaultStatePath()).toBe('custom');
	expect(execFileSync('git', ['check-ignore', 'data/d1']).toString().trim()).toBe('data/d1');
});
