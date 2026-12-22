import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { expect } from '@playwright/test';
import sharp from 'sharp';

/** A real picture file, as the import needs (it decodes the photos): `width` × `height` pixels in `format`. */
export const picture = (format: 'jpeg' | 'png' | 'webp' = 'png', width = 800, height = 600) =>
	sharp({ create: { width, height, channels: 3, background: '#c33' } })
		[format]()
		.toBuffer();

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

/** Starts an npm script, `start` by default (against the existing build); `HOST` is only set when given. `output()` is stdout and stderr. */
export function start(env: Record<string, string>, args = ['start']) {
	// An empty inbox by default: the developer's own data/photos must not change the tests.
	const base: NodeJS.ProcessEnv = { ...process.env, PHOTOS_INBOX_PATH: tempDir() };
	delete base.HOST;
	const child = spawn('npm', args, {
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
 * Starts a server on a fresh database; `photos` maps `<section>/<file>` to its bytes (see `picture`), in the photos
 * folder, `inbox` the same for the photo inbox; `extra` are more environment variables.
 */
export async function serve(
	contentPath: string,
	photos: Record<string, Buffer> = {},
	inbox: Record<string, Buffer> = {},
	extra: Record<string, string> = {}
) {
	const root = tempDir();
	const photosPath = `${root}/photos`;
	const inboxPath = `${root}/inbox`;
	mkdirSync(`${photosPath}/recipes`, { recursive: true });
	mkdirSync(`${photosPath}/ingredients`, { recursive: true });
	mkdirSync(`${inboxPath}/recipes`, { recursive: true });
	mkdirSync(`${inboxPath}/ingredients`, { recursive: true });
	for (const [file, bytes] of Object.entries(photos)) writeFileSync(`${photosPath}/${file}`, bytes);
	for (const [file, bytes] of Object.entries(inbox)) writeFileSync(`${inboxPath}/${file}`, bytes);
	writeFileSync(`${root}/secret.txt`, 'secret');
	const port = await freePort();
	const env = {
		DATABASE_PATH: `${root}/app.db`,
		PHOTOS_PATH: photosPath,
		PHOTOS_INBOX_PATH: inboxPath
	};
	const server = start({ ...extra, ...env, PORT: String(port), CONTENT_PATH: contentPath });
	await waitUntilReachable('127.0.0.1', port);
	return {
		...server,
		env,
		url: `http://localhost:${port}`,
		get: (path: string) => fetch(`http://localhost:${port}${path}`)
	};
}
