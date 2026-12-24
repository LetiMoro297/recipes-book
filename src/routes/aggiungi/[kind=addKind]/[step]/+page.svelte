<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { nextScreen, previousScreen, screenById } from '../../../../lib/add-content/flow.ts';
	import type { Draft } from '../../../../lib/add-content/flow.ts';
	import { screenComponents } from '../../../../lib/add-content/screens.ts';
	import { getWizard } from '../../../../lib/add-content/wizard-state.svelte.ts';
	import { progress, screenTitle } from '../../../../lib/add-content/wizard.ts';
	import { newIngredientLabel, newRecipeLabel } from '../../../../lib/labels.ts';
	import { pageTitle } from '../../../../lib/site.ts';
	import { addKindOf, addScreenPath } from '../../../../lib/urls.ts';

	let { data, form } = $props();

	// The route matcher and the load let only a known kind and step reach this page.
	const wizard = $derived(getWizard(addKindOf(page.params.kind!)!));
	const flow = $derived(wizard.flow);
	// The step can be missing from the flow (the hub of the new ingredients with none pending): the guard replaces it.
	const screen = $derived(screenById(flow, page.params.step!));

	function onleave(direction: 'next' | 'back', draft: Draft) {
		if (!screen) return;
		wizard.move(draft);
		const to = direction === 'next' ? nextScreen(flow, screen) : previousScreen(flow, screen);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; the path comes from urls.ts
		if (to) goto(addScreenPath(flow.kind, to.id));
	}
</script>

<svelte:head>
	<title>{pageTitle(screen ? screenTitle(screen) : '')}</title>
</svelte:head>

<p class="kind">{flow.kind === 'recipe' ? newRecipeLabel : newIngredientLabel}</p>
{#if screen}
	{@const Screen = screenComponents[screen.type]}
	{#key screen.id}
		<Screen
			{screen}
			{flow}
			draft={wizard.draft}
			choices={data.choices}
			progress={progress(flow, screen)}
			{onleave}
			onchange={(draft) => wizard.move(draft)}
			errors={form?.errors}
			onsaved={() => wizard.discard()}
			photos={wizard.photosToSend(data.choices)}
			photoStatus={wizard.photoStatus}
			onphoto={(entry, file) => wizard.setPhoto(entry, file)}
		/>
	{/key}
{/if}

<style>
	.kind {
		margin-bottom: -0.5rem;
		font-size: 0.9rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
</style>
