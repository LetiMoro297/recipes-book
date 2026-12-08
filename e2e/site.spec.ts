import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { freePort, start, tempDir, waitUntilReachable } from './support.ts';

const lists = {
	'ingredient-categories.yaml': '- {id: verdura, name: Verdura}\n',
	'courses.yaml': '- {id: primo, name: Primo}\n',
	'tools.yaml': '- {id: forno, name: Forno}\n',
	'units.yaml': '- {id: g, name: g}\n'
};
const ingredient = (name: string) => `name: ${name}\ncategory: verdura\ncost: low\ndiet: vegan\n`;
const recipe = (title: string) =>
	`title: ${title}\ndescription: Semplice\nservings: 2\nprep_minutes: 5\ndifficulty: 1\ncourse: primo\ningredients:\n  - ingredient: aglio\nsteps:\n  - Cuocere\n`;

/** A content folder (`recipes` and `ingredients` map ids to names; an ingredient `aglio` is added to the recipes' needs). */
function content(recipes: Record<string, string>, ingredients: Record<string, string>) {
	const dir = `${tempDir()}/content`;
	mkdirSync(`${dir}/recipes`, { recursive: true });
	mkdirSync(`${dir}/ingredients`);
	for (const [name, text] of Object.entries(lists)) writeFileSync(`${dir}/${name}`, text);
	for (const [id, name] of Object.entries(ingredients))
		writeFileSync(`${dir}/ingredients/${id}.yaml`, ingredient(name));
	for (const [id, title] of Object.entries(recipes))
		writeFileSync(`${dir}/recipes/${id}.yaml`, recipe(JSON.stringify(title)));
	return dir;
}

/** Starts a server on a fresh database; `photos` maps `<section>/<file>` to its text. */
async function serve(contentPath: string, photos: Record<string, string> = {}) {
	const root = tempDir();
	const photosPath = `${root}/photos`;
	mkdirSync(`${photosPath}/recipes`, { recursive: true });
	mkdirSync(`${photosPath}/ingredients`, { recursive: true });
	for (const [file, text] of Object.entries(photos)) writeFileSync(`${photosPath}/${file}`, text);
	writeFileSync(`${root}/secret.txt`, 'secret');
	const port = await freePort();
	const env = { DATABASE_PATH: `${root}/app.db`, PHOTOS_PATH: photosPath };
	const server = start({ ...env, PORT: String(port), CONTENT_PATH: contentPath });
	await waitUntilReachable('127.0.0.1', port);
	return {
		...server,
		env,
		url: `http://127.0.0.1:${port}`,
		get: (path: string) => fetch(`http://127.0.0.1:${port}${path}`)
	};
}

const links = (html: string, prefix: string) =>
	[...html.matchAll(new RegExp(`<a href="(${prefix}[^"]*)">([^<]*)</a>`, 'g'))].map((m) => [
		m[1],
		m[2]
	]);
const section = (html: string, name: string) =>
	html.match(new RegExp(`<h2>${name}</h2>([\\s\\S]*?)(?=<h2>|</main>)`))?.[1] ?? '';

test.describe('home with content', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	const photoFiles = {
		'recipes/pasta-aglio-olio.jpg': 'recipe photo',
		'ingredients/aglio.png': 'ingredient photo',
		'recipes/torta.webp': 'webp photo',
		'ingredients/olio.JPG': 'upper-case photo'
	};

	test.beforeAll(async () => {
		site = await serve(
			content(
				{ torta: 'Torta', 'pasta-aglio-olio': 'Pasta aglio e olio' },
				{ olio: 'Olio', aglio: 'Aglio' }
			),
			photoFiles
		);
	});
	test.afterAll(() => site.stop());

	test('both lists, in order, with the paths of the URL scheme', async () => {
		const html = await (await site.get('/')).text();
		expect(html.indexOf('<h2>Ricette</h2>')).toBeLessThan(html.indexOf('<h2>Ingredienti</h2>'));
		expect(links(section(html, 'Ricette'), '/ricette/')).toEqual([
			['/ricette/pasta-aglio-olio', 'Pasta aglio e olio'],
			['/ricette/torta', 'Torta']
		]);
		expect(links(section(html, 'Ingredienti'), '/ingredienti/')).toEqual([
			['/ingredienti/aglio', 'Aglio'],
			['/ingredienti/olio', 'Olio']
		]);
	});

	test('the home reflects a re-import without a restart, and names are text', async () => {
		const next = content({ pane: 'Pane & <burro>' }, { aglio: 'Aglio' });
		execFileSync('node', ['scripts/import-content.ts'], {
			env: { ...process.env, ...site.env, PHOTOS_PATH: tempDir(), CONTENT_PATH: next }
		});
		const html = await (await site.get('/')).text();
		expect(links(section(html, 'Ricette'), '/ricette/')).toEqual([
			['/ricette/pane', 'Pane &amp; &lt;burro>']
		]);
		expect(html).not.toContain('<burro>');
		expect(section(html, 'Ingredienti')).not.toContain('olio');
	});
});

test.describe('photos', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	const photos = {
		'recipes/pasta.jpg': 'recipe photo',
		'ingredients/aglio.png': 'ingredient photo',
		'recipes/aglio.webp': 'recipe aglio photo',
		'ingredients/olio.JPG': 'upper-case photo',
		'ingredients/limone.jpeg': 'jpeg photo'
	};

	test.beforeAll(async () => {
		site = await serve(
			content(
				{ pasta: 'Pasta', torta: 'Torta', aglio: 'Aglio' },
				{ aglio: 'Aglio', olio: 'Olio', limone: 'Limone' }
			),
			photos
		);
	});
	test.afterAll(() => site.stop());

	const photo = async (path: string) => {
		const response = await site.get(path);
		return [response.status, response.headers.get('content-type'), await response.text()];
	};

	test('serves the bytes with the content type, by section', async () => {
		expect(await photo('/foto/ricette/pasta')).toEqual([200, 'image/jpeg', 'recipe photo']);
		expect(await photo('/foto/ingredienti/aglio')).toEqual([200, 'image/png', 'ingredient photo']);
		expect(await photo('/foto/ricette/aglio')).toEqual([200, 'image/webp', 'recipe aglio photo']);
		expect(await photo('/foto/ingredienti/olio')).toEqual([200, 'image/jpeg', 'upper-case photo']);
		expect(await photo('/foto/ingredienti/limone')).toEqual([200, 'image/jpeg', 'jpeg photo']);
		const headers = (await site.get('/foto/ricette/pasta')).headers;
		expect(headers.get('content-length')).toBe(String('recipe photo'.length));
		expect(headers.get('x-content-type-options')).toBe('nosniff');
		expect(headers.get('cache-control')).toBe('no-cache');
	});

	test('answers 404 for unknown ids, items without photo and other sections', async () => {
		for (const path of [
			'/foto/ricette/nope',
			'/foto/ricette/torta',
			'/foto/recipes/pasta',
			'/foto/ricette',
			'/foto/ricette/pasta/extra'
		])
			expect((await site.get(path)).status, path).toBe(404);
	});

	test('answers 404 for path traversal and never sends another file', async () => {
		for (const path of [
			'/foto/ricette/..%2F..%2Fingredients%2Faglio',
			'/foto/ricette/%2e%2e',
			'/foto/ricette/..%2Fpackage.json',
			'/foto/ricette/..%2F..%2Fsecret.txt'
		]) {
			const [status, , body] = await photo(path);
			expect(status, path).toBe(404);
			expect(body, path).not.toContain('secret');
			expect(body, path).not.toContain('recipes-book');
		}
	});

	test('answers 404 when the file was removed after the import', async () => {
		const { rmSync } = await import('node:fs');
		rmSync(`${site.env.PHOTOS_PATH}/recipes/pasta.jpg`);
		expect((await site.get('/foto/ricette/pasta')).status).toBe(404);
	});
});

test.describe('home without content', () => {
	test('shows the empty messages and no link', async () => {
		const site = await serve(content({}, {}));
		try {
			const response = await site.get('/');
			expect(response.status).toBe(200);
			const html = await response.text();
			expect(section(html, 'Ricette')).toContain('Nessuna ricetta.');
			expect(section(html, 'Ingredienti')).toContain('Nessun ingrediente.');
			expect(html).not.toMatch(/href="\/(ricette|ingredienti)\//);
		} finally {
			site.stop();
		}
	});

	test('shows the ingredients when there is no recipe', async () => {
		const site = await serve(content({}, { aglio: 'Aglio' }));
		try {
			const html = await (await site.get('/')).text();
			expect(section(html, 'Ricette')).toContain('Nessuna ricetta.');
			expect(links(section(html, 'Ingredienti'), '/ingredienti/')).toEqual([
				['/ingredienti/aglio', 'Aglio']
			]);
		} finally {
			site.stop();
		}
	});
});
