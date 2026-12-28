import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
	content,
	freePort,
	signIn,
	start,
	startDev,
	tempDir,
	waitUntilReachable
} from './support.ts';

const dev = async (env: Record<string, string>) => {
	const port = await freePort();
	const run = startDev(['--port', String(port)], env);
	await waitUntilReachable('localhost', port);
	const headers = { Cookie: await signIn(env.D1_STATE_PATH) };
	return { ...run, get: (path: string) => fetch(`http://localhost:${port}${path}`, { headers }) };
};

test.describe('npm run dev', () => {
	test('serves a new database with the recipes, and the synthetic photos', async () => {
		const { stop, get } = await dev({ D1_STATE_PATH: `${tempDir()}/new/d1` });
		try {
			const cards = await get('/schedario');
			expect(cards.status).toBe(200);
			expect(await cards.text()).toContain('/schedario#risotto-alla-zucca"');
			const photo = await get('/foto/ricette/risotto-alla-zucca');
			expect(photo.status).toBe(200);
			const bytes = readFileSync('tests/fixtures/content/photos/recipes/risotto-alla-zucca.webp');
			expect(Buffer.from(await photo.arrayBuffer()).equals(bytes)).toBe(true);
		} finally {
			stop();
		}
	});

	test('allows injected styles and the reload worker, but no inline script without its nonce', async () => {
		const { stop, get } = await dev({ D1_STATE_PATH: `${tempDir()}/d1` });
		try {
			const policy = (await get('/accesso')).headers.get('content-security-policy')!.split('; ');
			expect(policy).toContain("style-src 'self' 'unsafe-inline'");
			expect(policy).toContain("worker-src 'self' blob:");
			const scripts = policy.find((directive) => directive.startsWith('script-src '));
			expect(scripts).toMatch(/^script-src 'self' 'nonce-[^']+'$/);
		} finally {
			stop();
		}
	});

	test('invalid content is reported and the dev server answers', async () => {
		const { stop, get, output } = await dev({
			D1_STATE_PATH: `${tempDir()}/d1`,
			CONTENT_PATH: content({ pasta: { title: 'Pasta', course: 'primi' } }, { aglio: 'Aglio' }),
			PHOTOS_PATH: tempDir()
		});
		try {
			expect(output()).toContain("course has unknown id 'primi'");
			expect((await get('/')).status).toBe(200);
		} finally {
			stop();
		}
	});
});

test('the commands, the production build and the dev server share the database', async () => {
	const env = { D1_STATE_PATH: `${tempDir()}/d1`, PHOTOS_PATH: tempDir() };
	const update = spawnSync('npm', ['run', 'data:update'], {
		env: { ...process.env, ...env, CONTENT_PATH: content({ pasta: 'Pasta' }, { aglio: 'Aglio' }) }
	});
	expect(update.status).toBe(0);
	// Both start without content files: what they show can only come from the database.
	const later = { ...env, CONTENT_PATH: `${tempDir()}/nope` };
	const port = await freePort();
	const production = start(port, later);
	try {
		await waitUntilReachable('127.0.0.1', port);
		const headers = { Cookie: await signIn(env.D1_STATE_PATH) };
		const html = await (await fetch(`http://127.0.0.1:${port}/schedario`, { headers })).text();
		expect(html).toContain('/schedario#pasta"');
	} finally {
		production.stop();
	}
	await production.exited;
	const { stop, get } = await dev(later);
	try {
		expect(await (await get('/schedario')).text()).toContain('/schedario#pasta"');
	} finally {
		stop();
	}
});
