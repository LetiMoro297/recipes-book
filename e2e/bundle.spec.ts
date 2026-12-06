import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('the client bundle contains no database code', () => {
	const files = readdirSync('build/client', { recursive: true, encoding: 'utf8' }).filter((f) =>
		f.endsWith('.js')
	);
	expect(files.length).toBeGreaterThan(0);
	for (const file of files) {
		expect(readFileSync(`build/client/${file}`, 'utf8')).not.toMatch(
			/better-sqlite3|drizzle|recipes\.db/i
		);
	}
});
