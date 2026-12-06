import { mkdirSync, mkdtempSync } from 'node:fs';

/** A fresh temporary directory inside the repository (`.cache/` is git-ignored). */
export function tempDir() {
	mkdirSync('.cache/test', { recursive: true });
	return mkdtempSync('.cache/test/');
}
