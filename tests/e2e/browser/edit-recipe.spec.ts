import type { Page, TestInfo } from '@playwright/test';
import { query } from '../support.ts';
import { expect, hydrated, open, test } from './fixtures.ts';

const heading = (page: Page, name: string) =>
	page.getByRole('heading', { level: 1, name, exact: true });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Puts a recipe in the database, with an id no other test, project or attempt uses. */
async function addRecipe(name: string, { project, retry }: TestInfo) {
	const id = `${name}-${project.name}-${retry}`;
	const run = (text: string) => query('data/e2e-d1', text);
	await run(
		`insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
		values ('${id}', 'Ciambella', 'Soffice.', 4, 10, 1, 'dolce')`
	);
	await run(
		`insert into recipe_ingredient (recipe_id, position, ingredient_id, quantity, unit_id)
		values ('${id}', 0, 'noci', 20, 'g')`
	);
	await run(`insert into recipe_step (recipe_id, position, text) values ('${id}', 0, 'Cuocere.')`);
	return { path: `/ricette/${id}`, summary: `/modifica/ricetta/${id}/riepilogo` };
}

/** The link "Modifica" of a question of the summary. */
const change = (page: Page, question: string) =>
	page
		.locator('dl > div')
		.filter({ has: page.getByText(question, { exact: true }) })
		.getByRole('link', { name: 'Modifica' })
		.click();

/** Changes the title from the summary, and comes back to it. */
async function retitle(page: Page, title: string) {
	await change(page, 'Titolo?');
	await expect(heading(page, 'Titolo?')).toBeVisible();
	await page.locator('#answer').fill(title);
	await button(page, 'Avanti').click();
	await expect(heading(page, 'Riepilogo')).toBeVisible();
	await expect(page.getByText(title, { exact: true })).toBeVisible();
}

const save = (page: Page) => button(page, 'Salva le modifiche').click();

test('edits the answers and the photo, then removes it', async ({ page, signedIn }, testInfo) => {
	const { path, summary } = await addRecipe('ciambella-foto', testInfo);
	await signedIn({ level: 'edit' });
	await open(page, path);
	await page.getByRole('link', { name: 'Modifica', exact: true }).click();
	await expect(heading(page, 'Riepilogo')).toBeVisible();

	await retitle(page, 'Ciambella alle noci');
	await change(page, 'Ingredienti?');
	await expect(heading(page, 'Ingredienti?')).toBeVisible();
	await page.getByRole('link', { name: 'Modifica', exact: true }).click();
	await expect(heading(page, 'Quale ingrediente?')).toBeVisible();
	await button(page, 'Avanti').click();
	await expect(heading(page, 'Quanto?')).toBeVisible();
	await page.locator('#answer').fill('35');
	for (const question of ['Quanto?', 'Unità di misura?', 'Una nota?']) {
		await expect(heading(page, question)).toBeVisible();
		await page.getByRole('button', { name: /^(Avanti|Salta)$/ }).click();
	}
	await expect(heading(page, 'Ingredienti?')).toBeVisible();
	await button(page, 'Avanti').click();
	await expect(heading(page, 'Riepilogo')).toBeVisible();

	await page
		.getByLabel('Foto della ricetta', { exact: true })
		.setInputFiles('tests/fixtures/content/photos/recipes/risotto-alla-zucca.webp');
	await expect(button(page, 'Togli Foto della ricetta')).toBeVisible();
	await expect(button(page, 'Salva le modifiche')).toBeEnabled();
	await save(page);

	await expect(page).toHaveURL(path);
	await expect(heading(page, 'Ciambella alle noci')).toBeVisible();
	await expect(page.getByText('35 g')).toBeVisible();
	const photo = page.getByRole('img', { name: 'Ciambella alle noci' });
	await expect(photo).toBeVisible();
	const served = await page.request.get((await photo.getAttribute('src'))!);
	expect(served.headers()['content-type']).toBe('image/jpeg');

	await page.getByRole('link', { name: 'Modifica', exact: true }).click();
	await expect(page).toHaveURL(summary);
	await expect(page.getByRole('img', { name: 'Foto attuale' })).toBeVisible();
	await expect(page.getByText('Hai ripreso le modifiche non salvate.')).toHaveCount(0);
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow).toBeLessThanOrEqual(0);
	await button(page, 'Togli Foto della ricetta').click();
	await expect(page.getByText('La foto sarà tolta quando salvi.')).toBeVisible();
	await save(page);
	await expect(page).toHaveURL(path);
	await expect(heading(page, 'Ciambella alle noci')).toBeVisible();
	await expect(page.locator('img[src^="/foto/"]')).toHaveCount(0);
});

test('keeps the unsaved changes until they are cancelled', async ({ page, signedIn }, testInfo) => {
	const { path } = await addRecipe('ciambella-bozza', testInfo);
	const note = page.getByText('Hai ripreso le modifiche non salvate.');
	await signedIn({ level: 'edit' });
	await open(page, path);
	await page.getByRole('link', { name: 'Modifica', exact: true }).click();
	await retitle(page, 'Ciambella nuova');
	await page.goto(path);
	await hydrated(page);
	await page.getByRole('link', { name: 'Modifica', exact: true }).click();
	await expect(note).toBeVisible();
	await expect(page.getByText('Ciambella nuova', { exact: true })).toBeVisible();

	await button(page, 'Annulla').click();
	await button(page, 'Continua a modificare').click();
	await expect(page.getByText('Ciambella nuova', { exact: true })).toBeVisible();
	await button(page, 'Annulla').click();
	await button(page, 'Sì, annulla le modifiche').click();
	await expect(heading(page, 'Ciambella')).toBeVisible();
	await page.getByRole('link', { name: 'Modifica', exact: true }).click();
	await expect(page.getByText('Ciambella', { exact: true })).toBeVisible();
	await expect(note).toHaveCount(0);
});

test('refuses the second of two saves', async ({ page, browser, baseURL, signedIn }, testInfo) => {
	const { path, summary } = await addRecipe('ciambella-doppia', testInfo);
	await signedIn({ level: 'edit' });
	// Another browser of the same person: unsaved changes are shared between the pages of one.
	const other = await browser.newContext({
		baseURL,
		storageState: await page.context().storageState()
	});
	const first = await other.newPage();
	await open(first, summary);
	await open(page, summary);

	await retitle(first, 'Ciambella prima');
	await retitle(page, 'Ciambella seconda');
	await save(first);
	await expect(heading(first, 'Ciambella prima')).toBeVisible();
	await save(page);
	await expect(page.getByText('Nel frattempo questa ricetta è stata modificata')).toBeVisible();
	await expect(page).toHaveURL(summary);
	await expect(page.getByText('Ciambella seconda', { exact: true })).toBeVisible();

	await button(page, 'Annulla').click();
	await button(page, 'Sì, annulla le modifiche').click();
	await expect(page).toHaveURL(path);
	await expect(heading(page, 'Ciambella prima')).toBeVisible();
	await other.close();
});

test('goes back from a new entry to its question', async ({ page, signedIn }, testInfo) => {
	const { summary } = await addRecipe('ciambella-portata', testInfo);
	await signedIn({ level: 'edit' });
	await open(page, summary);
	await change(page, 'Portata?');
	await expect(heading(page, 'Portata?')).toBeVisible();
	await page.locator('#answer').selectOption({ label: 'Altro…' });
	await expect(heading(page, 'Nome della nuova portata?')).toBeVisible();
	await button(page, 'Precedente').click();
	await expect(heading(page, 'Portata?')).toBeVisible();
	await expect(page).toHaveURL(/\/course$/);
});
