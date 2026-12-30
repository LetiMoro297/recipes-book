import type { Page, TestInfo } from '@playwright/test';
import { query } from '../support.ts';
import { expect, open, test } from './fixtures.ts';

const heading = (page: Page, name: string) =>
	page.getByRole('heading', { level: 1, name, exact: true });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Puts an ingredient in the database, with an id and a name no other test, project or attempt uses. */
async function addIngredient({ project, retry }: TestInfo, start = 'uvetta') {
	const id = `${start}-${project.name}-${retry}`;
	await query(
		'data/e2e-d1',
		`insert into ingredient (id, name, category_id, cost, diet, no_allergens)
		select '${id}', 'Uvetta ${id}', id, 'low', 'vegan', 1 from ingredient_category limit 1`
	);
	return { id, path: `/ingredienti/${id}` };
}

test('edits the name and adds a photo', async ({ page, signedIn }, testInfo) => {
	const { id, path } = await addIngredient(testInfo);
	const name = `Sultanina ${id}`;
	await signedIn({ level: 'edit' });
	await open(page, path);
	await page.getByRole('link', { name: 'Modifica', exact: true }).click();
	await expect(heading(page, 'Riepilogo')).toBeVisible();

	await page
		.locator('dl > div')
		.filter({ has: page.getByText('Nome?', { exact: true }) })
		.getByRole('link', { name: 'Modifica' })
		.click();
	await expect(heading(page, 'Nome?')).toBeVisible();
	await page.locator('#answer').fill(name);
	await button(page, 'Avanti').click();
	await expect(heading(page, 'Riepilogo')).toBeVisible();

	await page
		.getByLabel("Foto dell'ingrediente", { exact: true })
		.setInputFiles('tests/fixtures/content/photos/recipes/risotto-alla-zucca.webp');
	await expect(button(page, "Togli Foto dell'ingrediente")).toBeVisible();
	await expect(button(page, 'Salva le modifiche')).toBeEnabled();
	await button(page, 'Salva le modifiche').click();

	await expect(page).toHaveURL(path);
	await expect(heading(page, name)).toBeVisible();
	const photo = page.getByRole('img', { name });
	await expect(photo).toBeVisible();
	const served = await page.request.get((await photo.getAttribute('src'))!);
	expect(served.headers()['content-type']).toBe('image/jpeg');
});

test('goes back from a new category to its question', async ({ page, signedIn }, testInfo) => {
	const { path } = await addIngredient(testInfo, 'uvetta-categoria');
	await signedIn({ level: 'edit' });
	await open(page, path);
	await page.getByRole('link', { name: 'Modifica', exact: true }).click();
	await page
		.locator('dl > div')
		.filter({ has: page.getByText('Categoria?', { exact: true }) })
		.getByRole('link', { name: 'Modifica' })
		.click();
	await expect(heading(page, 'Categoria?')).toBeVisible();
	await page.locator('#answer').selectOption({ label: 'Altro…' });
	await expect(heading(page, 'Nome della nuova categoria?')).toBeVisible();
	await button(page, 'Precedente').click();
	await expect(heading(page, 'Categoria?')).toBeVisible();
	await expect(page).toHaveURL(/\/category$/);
});
