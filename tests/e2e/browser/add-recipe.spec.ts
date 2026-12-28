import type { Page } from '@playwright/test';
import { expect, hydrated, open, test, unique } from './fixtures.ts';

const heading = (page: Page, name: string) =>
	page.getByRole('heading', { level: 1, name, exact: true });
// Enter, not a click: at 360 px the fixed back arrow can cover the bottom right button, also scrolled to the end.
const next = (page: Page) => page.getByRole('button', { name: /^(Avanti|Salta)$/ }).press('Enter');

/** Answers the screen of `question`; without a value an optional question is skipped. */
async function answer(page: Page, question: string, value?: string) {
	await expect(heading(page, question)).toBeVisible();
	const control = page.locator('#answer');
	if (value !== undefined) {
		if (await control.evaluate((e) => e.tagName === 'SELECT'))
			await control.selectOption({ label: value });
		else await control.fill(value);
	}
	await next(page);
}

async function answerNo(page: Page, question: string) {
	await expect(heading(page, question)).toBeVisible();
	await page.getByRole('radio', { name: 'No' }).check();
	await next(page);
}

/** Without a quantity the wizard asks for no unit. */
async function addIngredientLine(page: Page, name: string) {
	await page.getByRole('link', { name: 'Aggiungi un ingrediente' }).click();
	await answer(page, 'Quale ingrediente?', name);
	await answer(page, 'Quanto?');
	await answer(page, 'Una nota?');
}

test('adds a recipe with a photo and a new ingredient', async ({ page, signedIn }, testInfo) => {
	// The database outlives a failed attempt: a retry needs its own names.
	const title = `${unique('Zuppa', testInfo)} ${testInfo.retry}`;
	const newIngredient = `${unique('Radicchio', testInfo)} ${testInfo.retry}`;
	const step = 'Cuocere tutto insieme.';
	await signedIn();
	await open(page, '/');
	await page.getByRole('link', { name: 'Aggiungi' }).click();
	await page.getByRole('link', { name: 'Una ricetta' }).click();

	await answer(page, 'Titolo?', title);
	await answer(page, 'Titolo per lo schedario?');
	await answer(page, 'Descrizione?', 'Calda.');
	await answer(page, 'Per quante persone?', '2');
	await answer(page, 'Minuti di preparazione?', '10');
	await answer(page, 'Minuti di cottura?');
	await answer(page, 'Difficoltà?', '2');
	await answer(page, 'Portata?', 'Primo');
	await answer(page, "Chi l'ha ideata?");
	await answer(page, 'Link alla ricetta su un altro sito?');
	await answer(page, 'Note?');
	await answer(page, 'Strumenti?');
	await answerNo(page, 'Vuoi dividere gli ingredienti in gruppi?');

	await expect(heading(page, 'Ingredienti?')).toBeVisible();
	await addIngredientLine(page, 'Zucca');
	await expect(heading(page, 'Ingredienti?')).toBeVisible();
	await addIngredientLine(page, newIngredient);
	await expect(heading(page, 'Ingredienti?')).toBeVisible();
	await next(page);

	await answerNo(page, 'Vuoi dividere i passaggi in gruppi?');
	await expect(heading(page, 'Passaggi?')).toBeVisible();
	await page.getByRole('link', { name: 'Aggiungi un passaggio' }).click();
	await answer(page, 'Cosa si fa?', step);
	await expect(heading(page, 'Passaggi?')).toBeVisible();
	await next(page);

	await expect(heading(page, 'Ingredienti nuovi da creare?')).toBeVisible();
	await page.getByRole('link', { name: 'Crea' }).click();
	await answer(page, 'Categoria?', 'Verdura');
	await answer(page, 'Costo?', 'Costo basso');
	await answer(page, 'Dieta?', 'Vegano');
	await answer(page, 'Descrizione?');
	await answer(page, 'Mesi di stagione?');
	await answer(page, 'Paesi di origine?');
	await answer(page, 'Allergeni?');
	await expect(heading(page, 'Ingredienti nuovi da creare?')).toBeVisible();
	await next(page);

	await expect(heading(page, 'Riepilogo')).toBeVisible();
	await page
		.getByLabel('Foto della ricetta', { exact: true })
		.setInputFiles('tests/fixtures/content/photos/recipes/risotto-alla-zucca.webp');
	const save = page.getByRole('button', { name: 'Salva la ricetta' });
	await expect(page.getByRole('button', { name: 'Togli Foto della ricetta' })).toBeVisible();
	await expect(save).toBeEnabled();
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow).toBeLessThanOrEqual(0);
	await save.press('Enter');

	await expect(page).toHaveURL(/\/ricette\/zuppa-/);
	await expect(heading(page, title)).toBeVisible();
	await expect(page.getByRole('link', { name: 'Zucca', exact: true })).toBeVisible();
	await expect(page.getByRole('link', { name: newIngredient, exact: true })).toBeVisible();
	await expect(page.getByText(step)).toBeVisible();
	const photo = page.getByRole('img', { name: title });
	await expect(photo).toBeVisible();
	await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).not.toBe(0);
	const served = await page.request.get((await photo.getAttribute('src'))!);
	expect(served.headers()['content-type']).toBe('image/jpeg');

	// The draft is gone.
	await page.goto('/aggiungi');
	await hydrated(page);
	await expect(page.getByRole('link', { name: 'Una ricetta' })).toBeVisible();
	await expect(page.getByRole('link', { name: /Riprendi/ })).toHaveCount(0);
});
