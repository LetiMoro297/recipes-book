import type { Page } from '@playwright/test';
import { ownerEmail, query } from '../support.ts';
import { expect, open, test } from './fixtures.ts';

const heading = (page: Page, name: string) =>
	page.getByRole('heading', { level: 1, name, exact: true });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const mark = (page: Page) => page.getByRole('img', { name: /manca un ingrediente/ });

/** Answers the screen of `question`; without a value an optional question is skipped. */
async function answer(page: Page, question: string, value?: string) {
	await expect(heading(page, question)).toBeVisible();
	const control = page.locator('#answer');
	if (value !== undefined) {
		if (await control.evaluate((e) => e.tagName === 'SELECT'))
			await control.selectOption({ label: value });
		else await control.fill(value);
	}
	await page.getByRole('button', { name: /^(Avanti|Salta)$/ }).click();
}

test('deletes a used ingredient and restores it', async ({ page, signedIn }, {
	project,
	retry
}) => {
	// Ingredient and recipe of its own, so that neither a retry nor another project meets an earlier attempt.
	const suffix = `${project.name}-${retry}`;
	const name = `Zafferano ${suffix.replaceAll('-', ' ')}`;
	const nameId = name.toLowerCase().replaceAll(' ', '-');
	const recipe = `risotto-giallo-${suffix}`;
	const run = (sql: string) => query('data/e2e-d1', sql);
	await run(
		`insert into ingredient (id, name, category_id, cost, diet, no_allergens)
		select '${nameId}', '${name}', id, 'low', 'vegan', 1 from ingredient_category limit 1`
	);
	await run(
		`insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
		values ('${recipe}', 'Risotto ${suffix}', 'Giallo.', 4, 10, 1, 'dolce')`
	);
	await run(
		`insert into recipe_ingredient (recipe_id, position, ingredient_id)
		values ('${recipe}', 0, '${nameId}')`
	);
	const path = `/ingredienti/${nameId}`;

	await signedIn({ email: ownerEmail });
	await open(page, path);
	await button(page, 'Elimina').click();
	await expect(page.getByRole('dialog', { name: `Eliminare «${name}»?` })).toContainText(
		'1 ricetta usa questo ingrediente'
	);
	await expect(button(page, 'Annulla')).toBeFocused();
	await button(page, 'Annulla').click();
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect(page).toHaveURL(path);
	await button(page, 'Elimina').click();
	await button(page, "Sì, elimina l'ingrediente").click();
	await expect(page).toHaveURL('/ingredienti');
	await expect(page.getByRole('link', { name, exact: true })).toHaveCount(0);

	await open(page, `/ricette/${recipe}`);
	await expect(page.getByText(`Manca un ingrediente: ${name}.`)).toBeVisible();
	await expect(mark(page)).toHaveCount(3);
	// The name of a deleted ingredient opens no card, also beside the recipe page: the link is followed.
	await page.getByRole('link', { name, exact: true }).click();
	await expect(page).toHaveURL(path);
	await expect(heading(page, 'Ingrediente mancante!')).toBeVisible();
	await expect(page.locator('#ingredient-card')).toHaveCount(0);
	await open(page, `/schedario#${recipe}`);
	const card = page.getByRole('dialog').locator('article');
	await expect(card).toHaveAttribute('data-missing', '');
	await expect(card).toHaveCSS('border-top-color', 'rgb(192, 57, 43)');
	// Nor does it on the card index.
	await card.getByRole('link', { name, exact: true }).click();
	await expect(page).toHaveURL(path);
	await expect(heading(page, 'Ingrediente mancante!')).toBeVisible();

	await open(page, '/aggiungi');
	await page.getByRole('link', { name: 'Un ingrediente', exact: true }).click();
	await answer(page, 'Nome?', name);
	await answer(page, 'Categoria?', 'Verdura');
	await answer(page, 'Costo?', 'Costo basso');
	await answer(page, 'Dieta?', 'Vegano');
	await answer(page, 'Descrizione?');
	await answer(page, 'Mesi di stagione?');
	await answer(page, 'Paesi di origine?');
	await answer(page, 'Allergeni?', 'Nessuno');
	await button(page, "Salva l'ingrediente").click();
	await expect(page).toHaveURL(path);
	await expect(heading(page, name)).toBeVisible();

	await open(page, `/ricette/${recipe}`);
	await expect(page.getByText('Manca un ingrediente')).toHaveCount(0);
	await expect(mark(page)).toHaveCount(0);
	await open(page, `/schedario#${recipe}`);
	await expect(page.getByRole('dialog').locator('article')).not.toHaveAttribute('data-missing');
});
