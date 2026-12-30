import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { eq, getTableName } from 'drizzle-orm';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { importContent } from '../content/import.ts';
import { dump, rows, testDb, validContent } from '../content/test-support.ts';
import { writeContent } from '../content/write.ts';
import * as t from '../db/schema.ts';
import { tempDir } from '../db/temp-dir.ts';
import { exportContent } from './export.ts';
import { publish } from './publish.ts';

const { db, empty } = await testDb();
const second = await testDb();

let webp: Buffer;
let jpeg: Buffer;
let transparent: Buffer;
beforeAll(async () => {
	const image = (alpha: number) =>
		sharp({
			create: { width: 6, height: 4, channels: 4, background: { r: 200, g: 0, b: 0, alpha } }
		});
	webp = await image(1).webp().toBuffer();
	jpeg = await image(1).jpeg().toBuffer();
	transparent = await image(0).webp({ lossless: true }).toBuffer();
});

const lists = {
	categories: '- {id: verdura, name: Verdura}\n- {id: latticini, name: "Latte, burro"}\n',
	courses: '- {id: primo, name: Primo}\n- {id: dolce, name: Dolce}\n',
	units: '- {id: g, name: g}\n- {id: spicchio, name: spicchio, plural: spicchi}\n'
};

/** Writes a recipe and an ingredient with every field, and a second recipe with none of the optional ones. */
async function seed() {
	const content = validContent({
		lists,
		ingredients: {
			pomodoro: [
				'name: Pomodoro',
				'category: verdura',
				'cost: low',
				'diet: vegan',
				'description: Rosso',
				'months: [6, 7]',
				'origin: [IT, ES]',
				'allergens: [gluten, milk]'
			].join('\n'),
			burro: 'name: Burro\ncategory: latticini\ncost: medium\ndiet: vegetarian\n'
		},
		recipes: {
			pasta: [
				'title: Pasta al pomodoro',
				'index_title: pomodoro',
				'description: "Semplice: davvero"',
				'servings: 4',
				'prep_minutes: 10',
				'cook_minutes: 0',
				'difficulty: 2',
				'course: primo',
				'source: Nonna',
				'link: https://example.com/pasta',
				'notes: "prima riga\\n  seconda riga\\r\\nterza"',
				'tools: [padella, forno]',
				'ingredients:',
				'  - {ingredient: pomodoro, quantity: 2.5, unit: spicchio, note: maturi, group: Sugo}',
				'  - {ingredient: burro, group: Fine}',
				'steps:',
				'  - {group: Sugo, text: Cuocere}',
				'  - {group: Fine, text: Mantecare}'
			].join('\n'),
			torta: [
				'title: Torta',
				'description: Dolce',
				'servings: 1',
				'prep_minutes: 0',
				'difficulty: 1',
				'course: dolce',
				'ingredients:',
				'  - ingredient: burro',
				'steps:',
				'  - Infornare'
			].join('\n')
		}
	});
	await writeContent(db, content);
	await db.update(t.recipe).set({ author: 'Giulia' }).where(eq(t.recipe.id, 'pasta'));
}

const photo = (bytes: Buffer) => ({ data: bytes.toString('base64') });

async function exported(previous?: string) {
	const out = tempDir();
	await exportContent(db, out, previous);
	return out;
}
const yamlOf = (out: string, file: string) => parse(readFileSync(join(out, file), 'utf8'));

describe('export', () => {
	it('writes every field with the author, in the stored order, and every list entry', async () => {
		await seed();
		const out = await exported();
		expect(yamlOf(out, 'recipes/pasta.yaml')).toEqual({
			title: 'Pasta al pomodoro',
			index_title: 'pomodoro',
			description: 'Semplice: davvero',
			servings: 4,
			prep_minutes: 10,
			cook_minutes: 0,
			difficulty: 2,
			course: 'primo',
			source: 'Nonna',
			link: 'https://example.com/pasta',
			notes: 'prima riga\n  seconda riga\r\nterza',
			tools: ['padella', 'forno'],
			ingredients: [
				{ ingredient: 'pomodoro', quantity: 2.5, unit: 'spicchio', note: 'maturi', group: 'Sugo' },
				{ ingredient: 'burro', group: 'Fine' }
			],
			steps: [
				{ group: 'Sugo', text: 'Cuocere' },
				{ group: 'Fine', text: 'Mantecare' }
			],
			author: 'Giulia'
		});
		expect(yamlOf(out, 'recipes/torta.yaml').author).toBe('Letizia');
		expect(yamlOf(out, 'ingredients/pomodoro.yaml')).toEqual({
			name: 'Pomodoro',
			category: 'verdura',
			cost: 'low',
			diet: 'vegan',
			description: 'Rosso',
			months: [6, 7],
			origin: ['IT', 'ES'],
			allergens: ['gluten', 'milk']
		});
		expect(yamlOf(out, 'ingredient-categories.yaml')).toEqual([
			{ id: 'verdura', name: 'Verdura' },
			{ id: 'latticini', name: 'Latte, burro' }
		]);
		expect(yamlOf(out, 'courses.yaml').map((c: { id: string }) => c.id)).toEqual([
			'primo',
			'dolce'
		]);
		expect(yamlOf(out, 'tools.yaml')).toHaveLength(2);
		expect(yamlOf(out, 'units.yaml')[1]).toEqual({
			id: 'spicchio',
			name: 'spicchio',
			plural: 'spicchi'
		});
		expect(readdirSync(join(out, 'photos/recipes'))).toEqual([]);
	});

	it('imports back into the same content, the author aside', async () => {
		await seed();
		const out = await exported();
		for (const id of ['pasta', 'torta']) {
			const file = join(out, 'recipes', `${id}.yaml`);
			writeFileSync(file, readFileSync(file, 'utf8').replace(/^author: .*\n/m, ''));
		}
		await second.empty();
		expect(await importContent(second.db, { contentPath: out, photosPath: tempDir() })).toEqual(
			expect.objectContaining({ ok: true })
		);
		const comparable = async (database: typeof db) =>
			Object.fromEntries(
				Object.entries(await dump(database)).map(([table, all]) => [
					table,
					all.map((row) => JSON.stringify({ ...row, author: undefined })).sort()
				])
			);
		expect(await comparable(second.db)).toEqual(await comparable(db));
	});

	it('keeps the order of the lists, not the gaps and ties of their positions', async () => {
		await seed();
		await rows(db, "update course set position = case id when 'primo' then 5 else 2 end");
		await rows(db, 'update ingredient_category set position = 3');
		const out = await exported();
		for (const id of ['pasta', 'torta']) {
			const file = join(out, 'recipes', `${id}.yaml`);
			writeFileSync(file, readFileSync(file, 'utf8').replace(/^author: .*\n/m, ''));
		}
		await second.empty();
		expect(await importContent(second.db, { contentPath: out, photosPath: tempDir() })).toEqual(
			expect.objectContaining({ ok: true })
		);
		const positions = (table: string) =>
			rows(second.db, `select id, position from ${table} order by position`);
		expect(await positions('course')).toEqual([
			{ id: 'dolce', position: 0 },
			{ id: 'primo', position: 1 }
		]);
		expect(await positions('ingredient_category')).toEqual([
			{ id: 'latticini', position: 0 },
			{ id: 'verdura', position: 1 }
		]);
	});

	it('exports a deleted ingredient as such, and loads it back with its recipe lines', async () => {
		await seed();
		await db.update(t.ingredient).set({ deleted: true }).where(eq(t.ingredient.id, 'burro'));
		const out = await exported();
		expect(yamlOf(out, 'ingredients/burro.yaml')).toMatchObject({ deleted: true });
		expect(yamlOf(out, 'ingredients/pomodoro.yaml')).not.toHaveProperty('deleted');
		for (const id of ['pasta', 'torta']) {
			const file = join(out, 'recipes', `${id}.yaml`);
			writeFileSync(file, readFileSync(file, 'utf8').replace(/^author: .*\n/m, ''));
		}
		await second.empty();
		expect(await importContent(second.db, { contentPath: out, photosPath: tempDir() })).toEqual(
			expect.objectContaining({ ok: true })
		);
		// The order of the rows is that of the files.
		const sorted = async (database: typeof db, table: string) =>
			(await dump(database))[table].map((row) => JSON.stringify(row)).sort();
		for (const table of ['ingredient', 'recipe_ingredient'])
			expect(await sorted(second.db, table)).toEqual(await sorted(db, table));
	});

	it('keeps listed, none and not stated allergens apart, through an import', async () => {
		const ingredient = (name: string, ...more: string[]) =>
			[`name: ${name}`, 'category: verdura', 'cost: low', 'diet: vegan', ...more].join('\n');
		await writeContent(
			db,
			validContent({
				lists,
				ingredients: {
					latte: ingredient('Latte', 'allergens: [milk]'),
					riso: ingredient('Riso', 'allergens: [none]'),
					sale: ingredient('Sale')
				},
				recipes: {}
			})
		);
		const out = await exported();
		const allergensOf = (id: string) => yamlOf(out, `ingredients/${id}.yaml`).allergens;
		expect(['latte', 'riso', 'sale'].map(allergensOf)).toEqual([['milk'], ['none'], undefined]);

		await second.empty();
		expect(await importContent(second.db, { contentPath: out, photosPath: tempDir() })).toEqual(
			expect.objectContaining({ ok: true })
		);
		const states = async (database: typeof db) =>
			rows(
				database,
				'select id, no_allergens, allergen from ingredient left join ingredient_allergen on ingredient_id = id order by id'
			);
		expect(await states(second.db)).toEqual(await states(db));
		expect(await states(second.db)).toEqual([
			{ id: 'latte', no_allergens: 0, allergen: 'milk' },
			{ id: 'riso', no_allergens: 1, allergen: null },
			{ id: 'sale', no_allergens: 0, allergen: null }
		]);
	});

	it('writes each photo in both formats, keeping the stored bytes, with white for transparency', async () => {
		await seed();
		await db.insert(t.recipePhoto).values({ recipeId: 'pasta', ...photo(transparent) });
		await db.insert(t.recipePhoto).values({ recipeId: 'torta', ...photo(jpeg) });
		await db.insert(t.ingredientPhoto).values({ ingredientId: 'burro', ...photo(webp) });
		const out = await exported();
		const file = (name: string) => readFileSync(join(out, 'photos', name));
		expect(file('recipes/pasta.webp').equals(transparent)).toBe(true);
		expect(file('recipes/torta.jpg').equals(jpeg)).toBe(true);
		expect(file('ingredients/burro.webp').equals(webp)).toBe(true);
		for (const [name, format] of [
			['recipes/pasta.jpg', 'jpeg'],
			['recipes/torta.webp', 'webp'],
			['ingredients/burro.jpg', 'jpeg']
		])
			expect(await sharp(file(name)).metadata()).toMatchObject({ format, width: 6, height: 4 });
		const white = await sharp(file('recipes/pasta.jpg')).raw().toBuffer();
		expect([...white.subarray(0, 3)]).toEqual([255, 255, 255]);
		expect(readdirSync(join(out, 'photos/ingredients')).sort()).toEqual([
			'burro.jpg',
			'burro.webp'
		]);
	});

	it('keeps the twin of an unchanged photo, and converts again a changed one', async () => {
		await seed();
		await db.insert(t.recipePhoto).values({ recipeId: 'pasta', ...photo(webp) });
		const previous = await exported();
		writeFileSync(join(previous, 'photos/recipes/pasta.jpg'), 'kept');
		const kept = await exported(previous);
		expect(readFileSync(join(kept, 'photos/recipes/pasta.jpg'), 'utf8')).toBe('kept');
		await db.update(t.recipePhoto).set(photo(transparent));
		const changed = await exported(previous);
		const twin = readFileSync(join(changed, 'photos/recipes/pasta.jpg'));
		expect((await sharp(twin).metadata()).format).toBe('jpeg');
	});

	it('leaves out a photo removed after it was listed', async () => {
		await seed();
		await db.insert(t.recipePhoto).values({ recipeId: 'torta', ...photo(jpeg) });
		// The listing is the only batch of the export.
		const removing = new Proxy(db, {
			get(object, key) {
				if (key !== 'batch') return Reflect.get(object, key);
				return async (statements: never) => {
					const listed = await object.batch(statements);
					await object.delete(t.recipePhoto);
					return listed;
				};
			}
		});
		const out = tempDir();
		await exportContent(removing, out);
		expect(existsSync(join(out, 'recipes/torta.yaml'))).toBe(true);
		expect(readdirSync(join(out, 'photos/recipes'))).toEqual([]);
	});

	it('leaves out an ingredient photo removed after it was listed', async () => {
		await seed();
		await db.insert(t.ingredientPhoto).values({ ingredientId: 'burro', ...photo(jpeg) });
		const removing = new Proxy(db, {
			get(object, key) {
				if (key !== 'batch') return Reflect.get(object, key);
				return async (statements: never) => {
					const listed = await object.batch(statements);
					await object.delete(t.ingredientPhoto);
					return listed;
				};
			}
		});
		const out = tempDir();
		await exportContent(removing, out);
		expect(existsSync(join(out, 'ingredients/burro.yaml'))).toBe(true);
		expect(readdirSync(join(out, 'photos/ingredients'))).toEqual([]);
	});

	it('fails naming the item whose photo is not a readable image', async () => {
		await seed();
		await db
			.insert(t.ingredientPhoto)
			.values({ ingredientId: 'burro', ...photo(jpeg.subarray(0, jpeg.length / 2)) });
		await expect(exported()).rejects.toThrow("the photo of ingredient 'burro'");
	});
});

const git = (dir: string, ...args: string[]) =>
	execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();

/** A checkout on `master`, with one commit, of a bare repository that stands for GitHub. */
function repositories() {
	const root = resolve(tempDir());
	const remote = join(root, 'remote.git');
	const checkout = join(root, 'checkout');
	mkdirSync(checkout);
	// No template: the sample hooks are of no use.
	execFileSync('git', ['init', '-q', '--bare', '--template=', remote]);
	// The git files outside `.git/`: the agents' sandbox forbids writing a `.git/config`.
	const gitDir = `--separate-git-dir=${join(root, 'checkout.git')}`;
	git(checkout, 'init', '-q', '--template=', '-b', 'master', gitDir);
	writeFileSync(join(checkout, 'code.txt'), 'code');
	git(checkout, 'add', 'code.txt');
	git(checkout, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'code');
	git(checkout, 'remote', 'add', 'origin', remote);
	git(checkout, 'push', '-q', 'origin', 'master');
	const run = () => publish(checkout, (out, previous) => exportContent(db, out, previous));
	/** Every branch of the remote with its commit. */
	const refs = () => git(remote, 'for-each-ref', '--format=%(refname:short) %(objectname)');
	const files = () => git(remote, 'ls-tree', '-r', '--name-only', 'backup').split('\n');
	const log = () => git(remote, 'log', '--format=%an|%s|%P', 'backup').split('\n');
	return { remote, checkout, run, refs, files, log };
}

describe('publishing', { timeout: 30_000 }, () => {
	it('creates the branch with one parentless commit of the exported files only, once', async () => {
		await seed();
		const repo = repositories();
		const before = repo.refs();
		expect(await repo.run()).toBe(true);
		expect(repo.log()).toEqual(['github-actions[bot]|chore(backup): update the content backup|']);
		expect(repo.files()).toEqual([
			'courses.yaml',
			'ingredient-categories.yaml',
			'ingredients/burro.yaml',
			'ingredients/pomodoro.yaml',
			'recipes/pasta.yaml',
			'recipes/torta.yaml',
			'tools.yaml',
			'units.yaml'
		]);
		expect(repo.refs()).toContain(before);
		const after = repo.refs();
		expect(await repo.run()).toBe(false);
		expect(repo.refs()).toBe(after);
		// Nothing left in the checkout.
		expect(git(repo.checkout, 'worktree', 'list').split('\n')).toHaveLength(1);
		expect(git(repo.checkout, 'status', '--porcelain')).toBe('');
	});

	it('mirrors added and removed content in one more commit', async () => {
		await seed();
		await db.insert(t.recipePhoto).values({ recipeId: 'torta', ...photo(webp) });
		const repo = repositories();
		await repo.run();
		await db.delete(t.recipe).where(eq(t.recipe.id, 'torta'));
		await db.insert(t.recipe).values({
			id: 'nuova',
			title: 'Nuova',
			description: 'x',
			servings: 1,
			prepMinutes: 1,
			difficulty: 1,
			courseId: 'primo'
		});
		expect(await repo.run()).toBe(true);
		expect(repo.log()).toHaveLength(2);
		expect(repo.files()).toContain('recipes/nuova.yaml');
		expect(repo.files().filter((f) => f.includes('torta'))).toEqual([]);
	});

	it('leaves the remote as it was when the database is empty, unreadable or the push fails', async () => {
		await seed();
		const repo = repositories();
		await repo.run();
		const before = repo.refs();

		await empty();
		await expect(repo.run()).rejects.toThrow('no recipe and no ingredient');

		await seed();
		await db.insert(t.recipePhoto).values({ recipeId: 'torta', data: 'bm90IGFuIGltYWdl' });
		await expect(repo.run()).rejects.toThrow("the photo of recipe 'torta'");

		await db.delete(t.recipePhoto);
		await db.delete(t.recipe).where(eq(t.recipe.id, 'torta'));
		git(repo.checkout, 'remote', 'set-url', '--push', 'origin', `${repo.remote}-missing`);
		await expect(repo.run()).rejects.toThrow();
		const unmigrated = await import('../db/local.ts').then((m) => m.openLocalDb(tempDir()));
		try {
			await expect(
				publish(repo.checkout, (out) => exportContent(unmigrated.db, out))
			).rejects.toThrow();
		} finally {
			await unmigrated.close();
		}
		expect(repo.refs()).toBe(before);
	});

	it('holds nothing about accounts and leaves the database as it is', async () => {
		await seed();
		await db.insert(t.user).values({
			id: 901,
			googleId: 'g-901',
			email: 'segreta@example.com',
			name: 'Segreta Persona',
			createdAt: new Date()
		});
		await db.insert(t.session).values({ tokenHash: 'h901', userId: 901, expiresAt: new Date() });
		await db
			.insert(t.invite)
			.values({ id: 901, tokenHash: 'i901', recipient: 'Invitata', expiresAt: new Date() });
		await db.insert(t.activity).values({ at: new Date(), action: 'sign_in', userId: 901 });
		const everything = async () => [
			await dump(db),
			...(await Promise.all(
				[t.user, t.session, t.invite, t.activity].map((table) =>
					rows(db, `select * from ${getTableName(table)}`)
				)
			))
		];
		try {
			const before = await everything();
			const repo = repositories();
			await repo.run();
			const history = git(repo.remote, 'log', '-p', '--format=fuller', 'backup');
			for (const secret of ['segreta', 'Segreta', 'Invitata', 'g-901', 'h901', 'i901'])
				expect(history).not.toContain(secret);
			expect(await everything()).toEqual(before);
		} finally {
			for (const table of [t.activity, t.session, t.invite, t.user]) await db.delete(table);
		}
	});
});

it('backup.ts without its settings names them and stops', () => {
	const run = spawnSync('node', ['scripts/backup.ts'], {
		encoding: 'utf8',
		env: {
			...process.env,
			CLOUDFLARE_API_TOKEN: '',
			CLOUDFLARE_ACCOUNT_ID: 'x',
			D1_DATABASE_ID: ''
		}
	});
	expect(run.status).not.toBe(0);
	expect(run.stderr).toContain('Missing: CLOUDFLARE_API_TOKEN, D1_DATABASE_ID.');
});

it('no npm script runs the backup', () => {
	expect(readFileSync('package.json', 'utf8')).not.toContain('backup');
	expect(existsSync('scripts/backup.ts')).toBe(true);
});

it('the workflow runs weekly and by hand, on master, one at a time', () => {
	const workflow = parse(readFileSync('.github/workflows/backup.yml', 'utf8'));
	expect(Object.keys(workflow.on)).toEqual(['schedule', 'workflow_dispatch']);
	expect(workflow.on.schedule).toEqual([{ cron: expect.stringMatching(/^\d+ \d+ \* \* [0-6]$/) }]);
	expect(workflow.permissions).toEqual({ contents: 'write' });
	expect(workflow.concurrency.group).toBe('backup');
	const steps = workflow.jobs.backup.steps;
	expect(steps[0].with).toEqual({ ref: 'master' });
	expect(steps.map((s: { run?: string }) => s.run).filter(Boolean)).toEqual([
		'npm ci --ignore-scripts',
		'node scripts/backup.ts'
	]);
	expect(Object.keys(steps.at(-1).env)).toEqual([
		'CLOUDFLARE_API_TOKEN',
		'CLOUDFLARE_ACCOUNT_ID',
		'D1_DATABASE_ID'
	]);
});
