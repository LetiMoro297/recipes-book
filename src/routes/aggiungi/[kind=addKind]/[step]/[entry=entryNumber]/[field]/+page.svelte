<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { entryScreen, entryStep } from '../../../../../../lib/add-content/flow.ts';
	import type { Draft, EntryScreen } from '../../../../../../lib/add-content/flow.ts';
	import type { ListKey } from '../../../../../../lib/add-content/lists.ts';
	import { screenComponents } from '../../../../../../lib/add-content/screens.ts';
	import { getWizard } from '../../../../../../lib/add-content/wizard-state.svelte.ts';
	import { entryLabel, newRecipeLabel } from '../../../../../../lib/labels.ts';
	import { pageTitle } from '../../../../../../lib/site.ts';
	import { addEntryPath, addKindOf, addScreenPath } from '../../../../../../lib/urls.ts';

	let { data } = $props();

	// The route matchers and the load let only a list of the recipe and a field of its entries reach this page.
	const wizard = $derived(getWizard(addKindOf(page.params.kind!)!));
	const flow = $derived(wizard.flow);
	const list = $derived(page.params.step as ListKey);
	const number = $derived(Number(page.params.entry));
	const screen = $derived(entryScreen(list, number, page.params.field!, wizard.draft)!);
	const Screen = screenComponents.field;

	function onleave(direction: 'next' | 'back', draft: Draft) {
		wizard.move(draft);
		const to = entryStep(flow, screen, draft, direction);
		const path =
			to.type === 'field'
				? addEntryPath(flow.kind, list, number, (to as EntryScreen).field.key)
				: addScreenPath(flow.kind, to.id);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; the path comes from urls.ts
		goto(path);
	}
</script>

<svelte:head>
	<title>{pageTitle(screen.field.question)}</title>
</svelte:head>

<p class="kind">{newRecipeLabel} · {entryLabel(list, number)}</p>
{#key screen.id}
	<Screen {screen} {flow} draft={wizard.draft} choices={data.choices} {onleave} />
{/key}

<style>
	.kind {
		margin-bottom: -0.5rem;
		font-size: 0.9rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
</style>
