import type { Page } from '@playwright/test';
import { ownerEmail } from '../support.ts';
import { expect, open, test } from './fixtures.ts';

const menuButton = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const closeButton = (page: Page) => page.getByRole('button', { name: 'Chiudi il menu' });
const drawer = (page: Page) => page.getByRole('navigation', { name: 'Menu' });

async function expectEntries(page: Page) {
	await expect(drawer(page).getByRole('link', { name: 'Ricette' })).toBeVisible();
	await expect(drawer(page).getByRole('link', { name: 'Ingredienti' })).toBeVisible();
	await expect(drawer(page).getByRole('button', { name: 'Esci' })).toBeVisible();
}

test('sends a visitor to the sign-in page', async ({ page }, testInfo) => {
	await page.goto('/');
	await expect(page).toHaveURL('/accesso');
	await expect(page.getByText('Accedi con Google')).toBeVisible();
	await expect(menuButton(page)).toHaveCount(0);
	const width = Number(testInfo.project.name.split('-')[1]);
	expect(await page.evaluate(() => window.innerWidth)).toBe(width);
});

test('opens and closes the menu of a guest', async ({ page, signedIn }) => {
	await signedIn();
	await open(page, '/');
	const outside = () => {
		const { width, height } = page.viewportSize()!;
		return page.mouse.click(width - 5, height / 2);
	};
	for (const close of [() => closeButton(page).click(), outside]) {
		await menuButton(page).click();
		await expectEntries(page);
		await expect(drawer(page).getByRole('link', { name: 'Gestione utenti' })).toHaveCount(0);
		await close();
		await expect(drawer(page)).toBeHidden();
	}
});

test('shows the owner the users entry', async ({ page, signedIn }) => {
	await signedIn({ email: ownerEmail });
	await open(page, '/');
	await menuButton(page).click();
	await expectEntries(page);
	await expect(drawer(page).getByRole('link', { name: 'Gestione utenti' })).toBeVisible();
});

test('navigates from the menu, also to the current page', async ({ page, signedIn }) => {
	await signedIn();
	await open(page, '/');
	for (let time = 0; time < 2; time++) {
		await menuButton(page).click();
		await drawer(page).getByRole('link', { name: 'Ingredienti' }).click();
		await expect(page).toHaveURL('/ingredienti');
		await expect(drawer(page)).toBeHidden();
	}
});

test('moves the focus into the menu and back with the keyboard', async ({ page, signedIn }) => {
	await signedIn();
	await open(page, '/');
	await menuButton(page).focus();
	await page.keyboard.press('Enter');
	await expect(drawer(page)).toBeVisible();
	await expect(closeButton(page)).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(drawer(page)).toBeHidden();
	await expect(menuButton(page)).toBeFocused();
});

test('signs out', async ({ page, signedIn }) => {
	await signedIn();
	await open(page, '/');
	await menuButton(page).click();
	await drawer(page).getByRole('button', { name: 'Esci' }).click();
	await expect(page).toHaveURL('/accesso');
	await page.goto('/');
	await expect(page).toHaveURL('/accesso');
});
