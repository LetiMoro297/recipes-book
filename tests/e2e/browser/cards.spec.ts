import type { Page } from '@playwright/test';
import { expect, hydrated, open, test } from './fixtures.ts';

const recipePath = '/ricette/risotto-alla-zucca';
const cardAddress = '/schedario#risotto-alla-zucca';

const tab = (page: Page) => page.getByRole('link', { name: 'Risotto alla zucca', exact: true });
const dialog = (page: Page) => page.getByRole('dialog');
const ingredientName = (page: Page, name = 'Zucca') =>
	page.getByRole('link', { name, exact: true });
const ingredientCard = (page: Page) => page.locator('#ingredient-card');
/** A click on the dimmed area around the recipe card. */
const clickDimmed = (page: Page) => page.mouse.click(5, 5);

async function expectCard(page: Page) {
	await expect(dialog(page)).toBeVisible();
	await expect(page).toHaveURL(cardAddress);
}

async function expectNoCard(page: Page) {
	await expect(dialog(page)).toHaveCount(0);
	await expect(page).toHaveURL('/schedario');
}

test.beforeEach(({ signedIn }) => signedIn());

test.describe('recipe card', () => {
	test('opens from its tab and closes with Escape and a click outside', async ({ page }) => {
		await open(page, '/schedario');
		for (const close of [() => page.keyboard.press('Escape'), () => clickDimmed(page)]) {
			await tab(page).click();
			await expectCard(page);
			await dialog(page).getByRole('heading', { name: 'Risotto alla zucca' }).click();
			await expectCard(page);
			await close();
			await expectNoCard(page);
		}
	});

	test('follows Back and Forward', async ({ page }) => {
		await open(page, '/schedario');
		await tab(page).click();
		await expectCard(page);
		await page.goBack();
		await expectNoCard(page);
		await page.goForward();
		await expectCard(page);
	});

	test('leaves no card in the history once closed', async ({ page }) => {
		await open(page, '/');
		await page.getByRole('link', { name: 'Apri lo schedario' }).click();
		await tab(page).click();
		await expectCard(page);
		await page.keyboard.press('Escape');
		await expectNoCard(page);
		await page.goBack();
		await expect(page).toHaveURL('/');
		await expect(dialog(page)).toHaveCount(0);
	});

	test('opens from its address, and no card from an unknown one', async ({ page, context }) => {
		await open(page, cardAddress);
		await expectCard(page);
		const other = await context.newPage();
		await open(other, '/schedario#nope');
		await expect(tab(other)).toBeVisible();
		await expect(dialog(other)).toHaveCount(0);
	});

	test('links to the recipe page', async ({ page }) => {
		await open(page, cardAddress);
		await dialog(page).getByRole('link', { name: 'Vai alla ricetta' }).click();
		await expect(page).toHaveURL(recipePath);
	});
});

test.describe('ingredient card where there is room', () => {
	test.skip(({ viewport }) => viewport!.width < 1280, 'No room for an ingredient card');

	test('shows beside a recipe card', async ({ page }) => {
		await open(page, cardAddress);
		const recipeCard = dialog(page).getByRole('article');
		const before = (await recipeCard.boundingBox())!;
		await ingredientName(page).click();
		await expect(ingredientCard(page)).toBeVisible();
		const beside = (await ingredientCard(page).boundingBox())!;
		expect(beside.x).toBeGreaterThanOrEqual(before.x + before.width);
		expect(await recipeCard.boundingBox()).toEqual(before);
		await expect(page).toHaveURL(cardAddress);
	});

	test('shows beside a recipe page', async ({ page }) => {
		await open(page, recipePath);
		await ingredientName(page).scrollIntoViewIfNeeded();
		const scroll = await page.evaluate(() => window.scrollY);
		await ingredientName(page).click();
		await expect(ingredientCard(page)).toBeVisible();
		const column = (await page.getByRole('main').boundingBox())!;
		const beside = (await ingredientCard(page).boundingBox())!;
		expect(beside.x).toBeGreaterThanOrEqual(column.x + column.width);
		expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
		await expect(page).toHaveURL(recipePath);
	});

	test('is replaced by the next ingredient', async ({ page }) => {
		await open(page, recipePath);
		await ingredientName(page).click();
		await expect(ingredientCard(page)).toBeVisible();
		for (let time = 0; time < 2; time++) {
			await ingredientName(page, 'Riso').click();
			await expect(ingredientCard(page)).toHaveCount(1);
			await expect(ingredientCard(page).getByRole('heading')).toHaveText('Riso');
		}
	});

	test('closes before the recipe card', async ({ page }) => {
		await open(page, '/schedario');
		for (const close of [() => page.keyboard.press('Escape'), () => clickDimmed(page)]) {
			await tab(page).click();
			await ingredientName(page).click();
			await expect(ingredientCard(page)).toBeVisible();
			await close();
			await expect(ingredientCard(page)).toHaveCount(0);
			await expectCard(page);
			await close();
			await expectNoCard(page);
		}
	});

	test('closes with the recipe card on Back, and stays closed on Forward', async ({ page }) => {
		await open(page, '/schedario');
		await tab(page).click();
		await ingredientName(page).click();
		await expect(ingredientCard(page)).toBeVisible();
		await page.goBack();
		await expectNoCard(page);
		await expect(ingredientCard(page)).toHaveCount(0);
		await page.goForward();
		await expectCard(page);
		await expect(ingredientCard(page)).toHaveCount(0);
	});

	test('takes clicks and Escape on a recipe page', async ({ page }) => {
		await open(page, recipePath);
		await ingredientName(page).click();
		await ingredientCard(page).getByRole('heading').click();
		await expect(ingredientCard(page)).toBeVisible();
		await page.getByRole('button', { name: 'Una persona in più' }).click();
		await expect(ingredientCard(page)).toHaveCount(0);
		await expect(page.getByLabel('Persone', { exact: true })).toHaveValue('5');
		await ingredientName(page).click();
		await expect(ingredientCard(page)).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(ingredientCard(page)).toHaveCount(0);
	});

	test('links to the ingredient page', async ({ page }) => {
		await open(page, recipePath);
		await ingredientName(page).click();
		await ingredientCard(page).getByRole('link', { name: "Vai all'ingrediente" }).click();
		await expect(page).toHaveURL('/ingredienti/zucca');
		await page.goBack();
		await expect(page).toHaveURL(recipePath);
		await hydrated(page);
		await expect(ingredientName(page)).toBeVisible();
		await expect(ingredientCard(page)).toHaveCount(0);
	});
});

test('an ingredient name opens its page where there is no room', async ({ page, viewport }) => {
	const narrow = viewport!.width === 360;
	if (!narrow) await page.setViewportSize({ width: 1100, height: viewport!.height });
	// At 1100 px there is room beside a recipe card, not beside a recipe page.
	for (const path of narrow ? [cardAddress, recipePath] : [recipePath]) {
		await open(page, path);
		await ingredientName(page).click();
		await expect(page).toHaveURL('/ingredienti/zucca');
		await expect(ingredientCard(page)).toHaveCount(0);
	}
});
