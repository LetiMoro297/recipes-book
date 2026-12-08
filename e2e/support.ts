import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { createServer } from 'node:net';
import { expect } from '@playwright/test';

export const freePort = () =>
	new Promise<number>((resolve) => {
		const s = createServer().listen(0, () => {
			const { port } = s.address() as { port: number };
			s.close(() => resolve(port));
		});
	});

export const tempDir = () => {
	mkdirSync('.cache/test', { recursive: true });
	return mkdtempSync('.cache/test/e2e-');
};

/** Starts `npm start` (against the existing build); `HOST` is only set when given. `output()` is stdout and stderr. */
export function start(env: Record<string, string>) {
	const base = { ...process.env };
	delete base.HOST;
	const child = spawn('npm', ['start'], {
		env: { ...base, ...env },
		stdio: ['ignore', 'pipe', 'pipe'],
		detached: true
	});
	let stdout = '';
	for (const stream of [child.stdout!, child.stderr!])
		stream.on('data', (chunk) => (stdout += chunk));
	const exited = new Promise<number | null>((resolve) => child.on('exit', resolve));
	// npm start runs the server as a grandchild: stop the whole process group.
	const stop = () => process.kill(-child.pid!, 'SIGTERM');
	return { exited, stop, output: () => stdout };
}

export const reachable = async (host: string, port: number) => {
	try {
		return (await fetch(`http://${host}:${port}/`)).ok;
	} catch {
		return false;
	}
};

export async function waitUntilReachable(host: string, port: number) {
	await expect.poll(() => reachable(host, port), { timeout: 30_000 }).toBe(true);
}
