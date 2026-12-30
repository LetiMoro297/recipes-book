import type { Page } from '@playwright/test';
import { ownerEmail, query } from '../support.ts';
import { expect, hydrated, open, test } from './fixtures.ts';

const expectNoOverflow = async (page: Page) =>
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
	).toBeLessThanOrEqual(0);

test('moves a course, renames a tool and merges another into it', async ({ page, signedIn }, {
	project,
	retry
}) => {
	// Entries and recipe of its own, so that neither a retry nor another project meets an earlier attempt.
	const key = `${project.name}-${retry}`;
	const [course, kept, renamed, merged] = ['Portata', 'Tegame', 'Casseruola', 'Pentolone'].map(
		(name) => `${name} ${key}`
	);
	for (const statement of [
		`insert into course select 'portata-${key}', '${course}', max(position) + 1 from course`,
		`insert into tool values ('tegame-${key}', '${kept}'), ('pentolone-${key}', '${merged}')`,
		`insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
		values ('zuppa-${key}', 'Zuppa', 'Calda.', 4, 10, 1, 'primo')`,
		`insert into recipe_tool values ('zuppa-${key}', 0, 'pentolone-${key}')`
	])
		await query('data/e2e-d1', statement);

	const button = (name: string) => page.getByRole('button', { name, exact: true });
	const edit = (name: string) => page.getByRole('link', { name: `Modifica ${name}`, exact: true });

	await signedIn({ email: ownerEmail });
	await open(page, '/');
	await button('Menu').click();
	await page.getByRole('link', { name: 'Gestione elenchi' }).click();
	await expect(page).toHaveURL('/gestione');
	await expectNoOverflow(page);

	const up = button(`Sposta su ${course}`);
	const place = async () =>
		(
			await page
				.getByRole('button', { name: /^Sposta su / })
				.evaluateAll((buttons) => buttons.map((b) => b.getAttribute('aria-label')))
		).indexOf(`Sposta su ${course}`);
	const before = await place();
	await up.click();
	await expect.poll(place).toBe(before - 1);
	await expect(up).toBeFocused();

	await edit(kept).click();
	await page.getByLabel('Nome', { exact: true }).fill(renamed);
	await button('Salva').click();
	await expect(page).toHaveURL('/gestione');
	await expect(edit(renamed)).toBeVisible();
	await hydrated(page);

	await edit(merged).click();
	const question = page.getByRole('dialog', { name: `Eliminare «${merged}»?` });
	await button('Unisci o elimina').click();
	await expect(question).toBeVisible();
	await expectNoOverflow(page);
	await expect(button('Annulla')).toBeFocused();
	await button('Annulla').click();
	await expect(question).toBeHidden();
	await expect(page).toHaveURL(`/gestione/strumenti/pentolone-${key}`);
	expect(
		await query('data/e2e-d1', `select tool_id from recipe_tool where recipe_id = 'zuppa-${key}'`)
	).toEqual([{ tool_id: `pentolone-${key}` }]);

	await button('Unisci o elimina').click();
	await page.getByLabel('Al suo posto').selectOption(renamed);
	await button('Sì, sostituisci ed elimina').click();
	await expect(page).toHaveURL('/gestione');
	await expect(edit(renamed)).toBeVisible();
	await expect(edit(merged)).toHaveCount(0);
	await open(page, `/ricette/zuppa-${key}`);
	await expect(page.getByText(renamed)).toBeVisible();
	await expect(page.getByText(merged)).toHaveCount(0);
});
