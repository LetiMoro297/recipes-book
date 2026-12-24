import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { importContent } from '../content/import.ts';
import { dump, project, rows } from '../content/test-support.ts';
import { openLocalDb } from './local.ts';
import { tempDir } from './temp-dir.ts';
import { runMigrations } from './migrate.ts';

const closers: (() => Promise<void>)[] = [];
afterAll(async () => {
	for (const close of closers) await close();
});
const open = async () => {
	const { db, close } = await openLocalDb(tempDir());
	closers.push(close);
	return db;
};

// The script itself needs Cloudflare: what it does to the database is `runMigrations`, run here on a
// local one. That a failing migration applies none is in `migrate.test.ts`.
describe('the database update of the deploy', { timeout: 60_000 }, () => {
	it('leaves a new database without content, users or invites', async () => {
		const db = await open();
		await runMigrations(db);
		expect(Object.values(await dump(db)).flat()).toEqual([]);
		for (const table of ['user', 'session', 'invite']) {
			expect(await rows(db, `select * from ${table}`)).toEqual([]);
		}
	});

	it('leaves every table of a database with content as it is', async () => {
		const db = await open();
		await runMigrations(db);
		expect((await importContent(db, project())).ok).toBe(true);
		const everything = async () => ({
			...(await dump(db)),
			migrations: await rows(db, 'select * from __drizzle_migrations')
		});
		const before = await everything();
		await runMigrations(db);
		expect(await everything()).toEqual(before);
	});

	it('runs the migrations and imports no content module', () => {
		const script = readFileSync('scripts/update-online-db.ts', 'utf8');
		expect(script).toContain('await runMigrations(db);');
		expect([...script.matchAll(/from '([^']+)'/g)].map((m) => m[1])).toEqual([
			'../src/lib/server/db/local.ts',
			'../src/lib/server/db/migrate.ts'
		]);
	});
});

describe('scripts/update-online-db.ts', () => {
	it('without settings, names them and creates no database', () => {
		const state = join(tempDir(), 'd1');
		const env: NodeJS.ProcessEnv = { ...process.env, D1_STATE_PATH: state };
		delete env.CLOUDFLARE_API_TOKEN;
		delete env.CLOUDFLARE_ACCOUNT_ID;
		delete env.D1_DATABASE_ID;
		const run = spawnSync('node', ['scripts/update-online-db.ts'], { env, encoding: 'utf8' });
		expect(run.status).toBe(1);
		expect(run.stderr).toContain(
			'Missing: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, D1_DATABASE_ID'
		);
		expect(existsSync(state)).toBe(false);
	}, 30_000);

	it('is run by no npm script', () => {
		const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
		expect(Object.values(scripts).join('\n')).not.toContain('update-online-db');
	});
});
