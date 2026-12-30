import { ownerEmail, query } from '../support.ts';
import { expect, open, test } from './fixtures.ts';

test('deletes a recipe after a cancel', async ({ page, signedIn }, { project, retry }) => {
	// A recipe of its own, so that neither a retry nor another project meets an earlier attempt.
	const id = `ciambella-eliminata-${project.name}-${retry}`;
	await query(
		'data/e2e-d1',
		`insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
		values ('${id}', 'Ciambella', 'Soffice.', 4, 10, 1, 'dolce')`
	);
	const path = `/ricette/${id}`;
	const button = (name: string) => page.getByRole('button', { name, exact: true });
	const question = page.getByRole('dialog', { name: 'Eliminare «Ciambella»?' });

	await signedIn({ email: ownerEmail });
	await open(page, path);
	// Closed, the confirmation must not take the focus reset that follows a navigation.
	await expect(page.locator('[autofocus]')).toHaveCount(0);
	const slots = [`ricettario:modifica:ricetta:${id}`, 'ricettario:modifica:ricetta:altra'];
	await page.evaluate((keys) => keys.forEach((key) => localStorage.setItem(key, '{}')), slots);
	const kept = () =>
		page.evaluate((keys) => keys.filter((key) => localStorage.getItem(key) !== null), slots);
	await button('Elimina').click();
	await expect(question).toBeVisible();
	await expect(button('Annulla')).toBeFocused();
	await button('Annulla').click();
	await expect(question).toBeHidden();
	await expect(page).toHaveURL(path);
	expect(await kept()).toEqual(slots);

	await button('Elimina').click();
	await button('Sì, elimina la ricetta').click();
	await expect(page).toHaveURL('/schedario');
	expect(await kept()).toEqual(slots.slice(1));
	expect((await page.request.get(path)).status()).toBe(404);
});
