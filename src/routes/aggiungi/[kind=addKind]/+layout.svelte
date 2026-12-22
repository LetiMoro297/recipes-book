<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		WizardState,
		browserStorage,
		setWizards
	} from '../../../lib/add-content/wizard-state.svelte.ts';
	import { noScriptNote } from '../../../lib/labels.ts';
	import { addKindOf } from '../../../lib/urls.ts';

	let { data, children } = $props();

	const storage = browserStorage();
	const wizards = setWizards({
		recipe: new WizardState('recipe', storage),
		ingredient: new WizardState('ingredient', storage)
	});
	/** The stored drafts are restored: the screens are created again to show their answers. */
	let ready = $state(false);

	onMount(() => {
		wizards.recipe.restore();
		wizards.ingredient.restore();
		ready = true;
	});

	// A screen the draft does not reach (a typed or bookmarked address) is replaced by the first open one.
	$effect(() => {
		const kind = addKindOf(page.params.kind ?? '');
		const step = page.params.step;
		if (!ready || !kind || !step) return;
		const { entry, field } = page.params;
		const target = wizards[kind].redirectTarget(
			step,
			data.choices,
			entry && field ? { number: entry, field } : undefined
		);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; the path comes from urls.ts
		if (target) goto(target, { replaceState: true });
	});
</script>

<noscript><p class="noscript">{noScriptNote}</p></noscript>
{#key ready}
	{@render children()}
{/key}

<style>
	.noscript {
		border: 1px solid var(--color-accent);
		padding: 0.5rem 1rem;
	}
</style>
