// What a staging run does to its database. Never used on production: it can delete everything.
import { sql } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { importContent } from '../content/import.ts';
import { defaultContentPath, defaultPhotosPath } from '../content/paths.ts';
import { reportImport } from '../content/report.ts';
import type { Db } from './index.ts';
import { runMigrations } from './migrate.ts';

/**
 * Drops every table, the migration record too, all or none. A table goes before the ones it refers to:
 * D1 enforces foreign keys, and deferring the checks would not defer `ON DELETE RESTRICT`.
 */
export async function resetDatabase(db: Db) {
	// SQLite's and Cloudflare's own tables stay.
	const links = await db.all<{ name: string; parent: string | null }>(sql`
		select m.name, f."table" as parent from sqlite_master m
		left join pragma_foreign_key_list(m.name) f
		where m.type = 'table' and m.name not like 'sqlite!_%' escape '!' and m.name not like '!_cf!_%' escape '!'
	`);
	const left = new Set(links.map((l) => l.name));
	const drops: BatchItem<'sqlite'>[] = [];
	while (left.size) {
		const free = [...left].filter(
			(name) => !links.some((l) => l.parent === name && l.name !== name && left.has(l.name))
		);
		if (!free.length) throw new Error(`Tables referring to each other: ${[...left].join(', ')}`);
		for (const name of free) {
			drops.push(db.run(sql`drop table ${sql.identifier(name)}`));
			left.delete(name);
		}
	}
	if (drops.length) await db.batch(drops as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]]);
}

/** Resets if asked, migrates, then loads the content only into an empty database. */
export async function updateStagingDb(db: Db, reset: boolean) {
	if (reset) await resetDatabase(db);
	await runMigrations(db);
	reportImport(
		await importContent(db, {
			contentPath: defaultContentPath(),
			photosPath: defaultPhotosPath()
		})
	);
}
