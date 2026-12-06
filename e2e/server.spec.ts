import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { networkInterfaces } from 'node:os';
import { expect, test } from '@playwright/test';

const lanAddress = Object.values(networkInterfaces())
	.flat()
	.find((i) => i?.family === 'IPv4' && !i.internal)?.address;

const freePort = () =>
	new Promise<number>((resolve) => {
		const s = createServer().listen(0, () => {
			const { port } = s.address() as { port: number };
			s.close(() => resolve(port));
		});
	});

const tempDir = () => {
	mkdirSync('.cache/test', { recursive: true });
	return mkdtempSync('.cache/test/e2e-');
};

/** Starts `npm start` (against the existing build); `HOST` is only set when given. */
function start(env: Record<string, string>) {
	const base = { ...process.env };
	delete base.HOST;
	const child = spawn('npm', ['start'], {
		env: { ...base, ...env },
		stdio: ['ignore', 'pipe', 'ignore'],
		detached: true
	});
	let stdout = '';
	child.stdout!.on('data', (chunk) => (stdout += chunk));
	const exited = new Promise<number | null>((resolve) => child.on('exit', resolve));
	// npm start runs the server as a grandchild: stop the whole process group.
	const stop = () => process.kill(-child.pid!, 'SIGTERM');
	return { exited, stop, output: () => stdout };
}

const reachable = async (host: string, port: number) => {
	try {
		return (await fetch(`http://${host}:${port}/`)).ok;
	} catch {
		return false;
	}
};

async function waitUntilReachable(host: string, port: number) {
	await expect.poll(() => reachable(host, port), { timeout: 30_000 }).toBe(true);
}

test.describe('server', () => {
	test('listens on loopback only by default', async () => {
		const port = await freePort();
		const { stop } = start({ PORT: String(port), DATABASE_PATH: `${tempDir()}/app.db` });
		try {
			await waitUntilReachable('127.0.0.1', port);
			if (lanAddress) expect(await reachable(lanAddress, port)).toBe(false);
		} finally {
			stop();
		}
	});

	test('HOST=0.0.0.0 makes the server listen on all interfaces', async () => {
		// Checked from the start-up report: no inbound connection from the network is made.
		const port = await freePort();
		const { stop, output } = start({
			PORT: String(port),
			DATABASE_PATH: `${tempDir()}/app.db`,
			HOST: '0.0.0.0'
		});
		try {
			await expect.poll(output, { timeout: 30_000 }).toContain(`http://0.0.0.0:${port}`);
		} finally {
			stop();
		}
	});

	test('start creates a missing database file', async () => {
		const port = await freePort();
		const path = `${tempDir()}/new/app.db`;
		const { stop } = start({ PORT: String(port), DATABASE_PATH: path });
		try {
			await waitUntilReachable('127.0.0.1', port);
			expect(existsSync(path)).toBe(true);
		} finally {
			stop();
		}
	});

	test('a failing migration stops the start', async () => {
		const port = await freePort();
		const path = `${tempDir()}/broken.db`;
		writeFileSync(path, 'this is not a SQLite database, at all, not even close to one'.repeat(5));
		const { exited } = start({ PORT: String(port), DATABASE_PATH: path });
		expect(await exited).not.toBe(0);
		expect(await reachable('127.0.0.1', port)).toBe(false);
	});
});
