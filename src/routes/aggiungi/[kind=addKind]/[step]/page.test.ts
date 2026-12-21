import { render } from 'svelte/server';
import { expect, it, vi } from 'vitest';
import { flowOf } from '../../../../lib/add-content/flow.ts';
import { groupsQuestions } from '../../../../lib/labels.ts';
import { addKinds } from '../../../../lib/urls.ts';

const state = vi.hoisted(() => ({ params: {} as Record<string, string> }));
vi.mock('$app/state', () => ({ page: state }));
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
vi.mock('$app/forms', () => ({ enhance: () => ({}) }));
const { default: Page } = await import('./+page.svelte');
const { WizardState, wizardKey } =
	await import('../../../../lib/add-content/wizard-state.svelte.ts');

const choices = {
	courses: [{ id: 'primo', name: 'Primo' }],
	categories: [{ id: 'verdura', name: 'Verdura' }],
	units: [],
	tools: [{ id: 'forno', name: 'Forno' }],
	ingredients: []
};

it('renders every screen of both flows with an empty draft', () => {
	for (const kind of ['recipe', 'ingredient'] as const)
		for (const screen of flowOf(kind).screens) {
			state.params = { kind: addKinds[kind], step: screen.id };
			const wizards = {
				recipe: new WizardState('recipe', {} as Storage),
				ingredient: new WizardState('ingredient', {} as Storage)
			};
			const { head, body } = render(Page, {
				props: { data: { choices }, form: null } as never,
				context: new Map([[wizardKey, wizards]])
			});
			const title =
				screen.type === 'summary'
					? 'Riepilogo'
					: screen.type === 'groups'
						? groupsQuestions[screen.list]
						: screen.field.question;
			expect(head, screen.id).toContain(`<title>${title} – Ricettario collaborativo</title>`);
			expect(body, screen.id).toContain(`>${title}</h1>`);
			expect(body).toContain(kind === 'recipe' ? 'Nuova ricetta' : 'Nuovo ingrediente');
			if (screen.id === 'course') expect(body).toContain('>Primo<');
			if (screen.id === 'category') expect(body).toContain('>Verdura<');
		}
});
