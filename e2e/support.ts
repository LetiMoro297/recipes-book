import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { expect } from '@playwright/test';
import { sql } from 'drizzle-orm';
import type { Level } from '../src/lib/content-codes.ts';
import { hashToken } from '../src/lib/server/access/tokens.ts';
import { openLocalDb } from '../src/lib/server/db/local.ts';
import { session, user } from '../src/lib/server/db/schema.ts';

export const ownerEmail = 'owner@example.com';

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

/** Runs a query on the database of a state folder, also while a server is using it. */
export async function query(statePath: string, text: string) {
	const { db, close } = await openLocalDb(statePath);
	try {
		return await db.all<Record<string, unknown>>(sql.raw(text));
	} finally {
		await close();
	}
}

/**
 * Adds a user with a session to the migrated database of a state folder, also while a server is using it: the tests
 * have no Google account. Returns the `Cookie` header of the session.
 */
export async function signIn(
	statePath: string,
	{ email = 'guest@example.com', token = randomUUID() as string, level = 'add' as Level } = {}
) {
	const { db, close } = await openLocalDb(statePath);
	try {
		await db.batch([
			db
				.insert(user)
				.values({ googleId: token, email, name: 'Prova', createdAt: new Date(), level }),
			db.insert(session).values({
				tokenHash: await hashToken(token),
				userId: sql`(select id from user where google_id = ${token})`,
				expiresAt: new Date(Date.now() + 3_600_000)
			})
		]);
	} finally {
		await close();
	}
	return `session=${token}`;
}

/** Runs a command that starts a server. `output()` is stdout and stderr. */
function run(command: string, args: string[], env: Record<string, string>, cwd = process.cwd()) {
	const base = { ...process.env };
	// Playwright forces colours, which would split the addresses of the output.
	delete base.FORCE_COLOR;
	const child = spawn(command, args, {
		cwd,
		env: { ...base, ...env },
		stdio: ['ignore', 'pipe', 'pipe'],
		detached: true
	});
	let stdout = '';
	for (const stream of [child.stdout!, child.stderr!])
		stream.on('data', (chunk) => (stdout += chunk));
	const exited = new Promise<number | null>((resolve) => child.on('exit', resolve));
	// The server is a grandchild: stop the whole process group.
	const stop = () => process.kill(-child.pid!, 'SIGTERM');
	return { exited, stop, output: () => stdout };
}

// Vite allows one server per project: `--bypass-lock` lets the tests run several, each on its own database.

/** Serves the existing build as production: `data:update`, then `vite preview`. */
export const start = (port: number, env: Record<string, string>, cwd?: string) =>
	run(
		'sh',
		[
			'-c',
			`npm run data:update && exec npx vite preview --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`
		],
		env,
		cwd
	);

/** `npm run dev` with these arguments. */
export const startDev = (args: string[], env: Record<string, string>) =>
	run('npm', ['run', 'dev', '--', ...args, '--bypass-lock'], env);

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

const lists = {
	'ingredient-categories.yaml': '- {id: verdura, name: Verdura}\n',
	'courses.yaml': '- {id: primo, name: Primo}\n- {id: dolce, name: Dolce}\n',
	'tools.yaml': '- {id: forno, name: Forno}\n- {id: pentola, name: Pentola}\n',
	'units.yaml': '- {id: g, name: g}\n- {id: spicchio, name: spicchio, plural: spicchi}\n'
};

export type IngredientFields = {
	name: string;
	description?: string;
	cost?: string;
	diet?: string;
	months?: number[];
	origin?: string[];
	allergens?: string[];
};
/** An ingredient line of a recipe: an ingredient id, or the id with quantity, unit, note and group. */
export type Line =
	string | { id: string; quantity?: number; unit?: string; note?: string; group?: string };
export type RecipeFields = {
	title: string;
	indexTitle?: string;
	course?: string;
	description?: string;
	servings?: number;
	prepMinutes?: number;
	cookMinutes?: number;
	difficulty?: number;
	source?: string;
	link?: string;
	notes?: string;
	tools?: string[];
	ingredients?: Line[];
	steps?: (string | { group: string; text: string })[];
};

const ingredient = ({
	name,
	description,
	cost,
	diet,
	months,
	origin,
	allergens
}: IngredientFields) =>
	[
		`name: ${JSON.stringify(name)}`,
		'category: verdura',
		`cost: ${cost ?? 'low'}`,
		`diet: ${diet ?? 'vegan'}`,
		...(description ? [`description: ${JSON.stringify(description)}`] : []),
		...(months ? [`months: [${months}]`] : []),
		...(origin ? [`origin: [${origin}]`] : []),
		...(allergens ? [`allergens: [${allergens}]`] : [])
	].join('\n') + '\n';

const line = (l: Line) => {
	const { id, quantity, unit, note, group } = typeof l === 'string' ? { id: l } : l;
	return [
		`  - ingredient: ${id}`,
		...(quantity === undefined ? [] : [`    quantity: ${quantity}`]),
		...(unit ? [`    unit: ${unit}`] : []),
		...(note ? [`    note: ${JSON.stringify(note)}`] : []),
		...(group ? [`    group: ${JSON.stringify(group)}`] : [])
	].join('\n');
};

const recipe = ({
	title,
	indexTitle,
	course = 'primo',
	description = 'Semplice',
	servings = 2,
	prepMinutes = 5,
	cookMinutes,
	difficulty = 1,
	source,
	link,
	notes,
	tools,
	ingredients = ['aglio'],
	steps = ['Cuocere']
}: RecipeFields) =>
	[
		`title: ${JSON.stringify(title)}`,
		...(indexTitle ? [`index_title: ${JSON.stringify(indexTitle)}`] : []),
		`description: ${JSON.stringify(description)}`,
		`servings: ${servings}`,
		`prep_minutes: ${prepMinutes}`,
		...(cookMinutes === undefined ? [] : [`cook_minutes: ${cookMinutes}`]),
		`difficulty: ${difficulty}`,
		`course: ${course}`,
		...(source ? [`source: ${JSON.stringify(source)}`] : []),
		...(link ? [`link: ${JSON.stringify(link)}`] : []),
		...(notes ? [`notes: ${JSON.stringify(notes)}`] : []),
		...(tools ? [`tools: [${tools}]`] : []),
		'ingredients:',
		...ingredients.map(line),
		'steps:',
		...steps.map((s) => `  - ${JSON.stringify(s)}`)
	].join('\n') + '\n';

/** A content folder: `recipes` and `ingredients` map ids to a name or to fields (a recipe uses `aglio` unless told otherwise). */
export function content(
	recipes: Record<string, string | RecipeFields>,
	ingredients: Record<string, string | IngredientFields>
) {
	const dir = `${tempDir()}/content`;
	mkdirSync(`${dir}/recipes`, { recursive: true });
	mkdirSync(`${dir}/ingredients`);
	for (const [name, text] of Object.entries(lists)) writeFileSync(`${dir}/${name}`, text);
	for (const [id, fields] of Object.entries(ingredients))
		writeFileSync(
			`${dir}/ingredients/${id}.yaml`,
			ingredient(typeof fields === 'string' ? { name: fields } : fields)
		);
	for (const [id, fields] of Object.entries(recipes))
		writeFileSync(
			`${dir}/recipes/${id}.yaml`,
			recipe(typeof fields === 'string' ? { title: fields } : fields)
		);
	return dir;
}

/**
 * Starts a server on a fresh database with the content of `contentPath`. `photos` are the photos the import finds, as
 * `<section>/<id>.webp`, with their bytes (empty when only the name is given). `get` asks as a
 * signed-in user who is not the owner, unless given another `cookie`.
 */
export async function serve(
	contentPath: string,
	photos: (string | [string, Buffer])[] = [],
	env: Record<string, string> = {}
) {
	const root = tempDir();
	const photosPath = `${root}/photos`;
	mkdirSync(`${photosPath}/recipes`, { recursive: true });
	mkdirSync(`${photosPath}/ingredients`);
	for (const photo of photos) {
		const [file, bytes] = typeof photo === 'string' ? [photo, ''] : photo;
		writeFileSync(`${photosPath}/${file}`, bytes);
	}
	const port = await freePort();
	const statePath = `${root}/d1`;
	const server = start(port, {
		D1_STATE_PATH: statePath,
		PHOTOS_PATH: photosPath,
		CONTENT_PATH: contentPath,
		...env
	});
	await waitUntilReachable('127.0.0.1', port);
	const cookie = await signIn(statePath);
	return {
		...server,
		statePath,
		cookie,
		photosPath,
		url: `http://127.0.0.1:${port}`,
		get: (path: string, as = cookie) =>
			fetch(`http://127.0.0.1:${port}${path}`, { headers: { Cookie: as }, redirect: 'manual' })
	};
}
