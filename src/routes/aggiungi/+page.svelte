<script lang="ts">
	import { onMount } from 'svelte';
	import { discardDraft, resumePath } from '../../lib/add-content/draft-store.ts';
	import { browserStorage } from '../../lib/add-content/wizard-state.svelte.ts';
	import {
		addAloneNote,
		addIngredientLabel,
		addLabel,
		addQuestion,
		addRecipeLabel,
		addSuspendedNotice,
		restartLabel,
		resumeIngredientLabel,
		resumeRecipeLabel
	} from '../../lib/labels.ts';
	import { pageTitle } from '../../lib/site.ts';
	import { addFlowPath } from '../../lib/urls.ts';
	import type { AddKind } from '../../lib/urls.ts';

	const kinds: { kind: AddKind; label: string; resume: string }[] = [
		{ kind: 'recipe', label: addRecipeLabel, resume: resumeRecipeLabel },
		{ kind: 'ingredient', label: addIngredientLabel, resume: resumeIngredientLabel }
	];
	/** The screen to resume each kind at, known in the browser only. */
	let resume = $state<Partial<Record<AddKind, string>>>({});

	onMount(() => {
		resume = {
			recipe: resumePath(browserStorage(), 'recipe'),
			ingredient: resumePath(browserStorage(), 'ingredient')
		};
	});
</script>

<svelte:head>
	<title>{pageTitle(addLabel)}</title>
</svelte:head>

<h1>{addQuestion}</h1>
<p>{addSuspendedNotice}</p>
<ul>
	{#each kinds as { kind, label, resume: resumeLabel } (kind)}
		<li>
			{#if resume[kind]}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
				<a href={resume[kind]}>{resumeLabel}</a>
				<a
					class="restart"
					href={addFlowPath(kind)}
					onclick={() => discardDraft(browserStorage(), kind)}
				>
					{restartLabel}
				</a>
			{:else}
				<a href={addFlowPath(kind)}>{label}</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/if}
		</li>
	{/each}
</ul>
<p>{addAloneNote}</p>

<style>
	ul {
		list-style: none;
		padding: 0;
		line-height: 2.5;
		font-size: 1.25rem;
		font-family: var(--font-serif);
	}
	a {
		color: var(--color-accent);
	}
	.restart {
		margin-left: 1rem;
		font-size: 1rem;
	}
</style>
