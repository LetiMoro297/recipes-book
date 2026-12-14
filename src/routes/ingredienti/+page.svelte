<script lang="ts">
	import { ingredientsLabel, noIngredientsLabel } from '../../lib/labels.ts';
	import { pageTitle } from '../../lib/site.ts';
	import { ingredientPath } from '../../lib/urls.ts';

	let { data } = $props();
</script>

<svelte:head>
	<title>{pageTitle(ingredientsLabel)}</title>
</svelte:head>

<h1>{ingredientsLabel}</h1>
{#if data.ingredients.length}
	<ul>
		{#each data.ingredients as ingredient (ingredient.id)}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
			<li><a href={ingredientPath(ingredient.id)}>{ingredient.name}</a></li>
		{/each}
	</ul>
{:else}
	<p>{noIngredientsLabel}</p>
{/if}

<style>
	ul {
		list-style: none;
		padding: 0;
		line-height: 2;
	}
</style>
