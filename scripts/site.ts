import { spawn, spawnSync } from 'node:child_process';
import { connect } from 'node:net';
import { resolveBrowser, siteOrigin, siteUrl } from '../src/lib/server/site-command.ts';

const browser = resolveBrowser(process.argv[2]);
if ('warning' in browser) console.warn(`Warning: ${browser.warning}`);

const { PORT = '3000' } = process.env;
const url = siteUrl(process.env);
// The server listens on HOST as `npm start` does: the loopback address unless given.
const host = process.env.HOST || '127.0.0.1';
const probeHost = host === '0.0.0.0' || host === '::' ? '127.0.0.1' : host;

const portInUse = await new Promise<boolean>((resolve) => {
	const socket = connect(Number(PORT), probeHost);
	socket.on('connect', () => resolve(true));
	socket.on('error', () => resolve(false));
	socket.end();
});
if (portInUse) {
	console.error(`Error: port ${PORT} is already in use.`);
	process.exit(1);
}

const server = spawn('node', ['build'], {
	env: {
		...process.env,
		HOST: host,
		ORIGIN: siteOrigin(process.env),
		// As `npm start` does: room for the photos of the add wizard.
		BODY_SIZE_LIMIT: process.env.BODY_SIZE_LIMIT || '100M'
	},
	stdio: 'inherit'
});
let ready = false;
let failed = false;
let interrupted = false;
server.on('exit', (code) => {
	if (!ready && !failed)
		console.error(interrupted ? 'Interrupted.' : 'Error: the server stopped before answering.');
	process.exit(failed || !ready ? code || 1 : (code ?? 0));
});
const stop = () => {
	interrupted = true;
	server.kill('SIGTERM');
};
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, stop);

const answers = async () => {
	try {
		return (
			(await fetch(`http://${probeHost.includes(':') ? `[${probeHost}]` : probeHost}:${PORT}/`))
				.status === 200
		);
	} catch {
		return false;
	}
};
const deadline = Date.now() + 30_000;
while (!(await answers())) {
	if (Date.now() > deadline) {
		console.error('Error: the server did not answer within 30 seconds.');
		failed = true;
		stop();
		await new Promise(() => {});
	}
	await new Promise((resolve) => setTimeout(resolve, 200));
}

ready = true;
{
	const open = (args: string[]) => spawnSync('open', args, { stdio: 'ignore' });
	const opened = 'app' in browser ? open(['-a', browser.app, url]) : open([url]);
	if (opened.error) {
		console.warn(`Warning: cannot run 'open': the site is at ${url}`);
	} else if (opened.status !== 0 && 'app' in browser) {
		console.warn(`Warning: cannot open ${browser.app}: using the default browser.`);
		open([url]);
	}
	console.log(`Site at ${url}. Ctrl+C to stop.`);
}
