<script lang="ts">
	import { siteName } from '../lib/site.ts';
	import { ingredientPath, recipePath } from '../lib/urls.ts';

	let { data } = $props();
</script>

<svelte:head>
	<title>{siteName}</title>
</svelte:head>

<h2>Ricette</h2>
{#if data.recipes.length}
	<ul>
		{#each data.recipes as recipe (recipe.id)}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() rejects these routes until their pages exist -->
			<li><a href={recipePath(recipe.id)}>{recipe.title}</a></li>
		{/each}
	</ul>
{:else}
	<p>Nessuna ricetta.</p>
{/if}

<h2>Ingredienti</h2>
{#if data.ingredients.length}
	<ul>
		{#each data.ingredients as ingredient (ingredient.id)}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() rejects these routes until their pages exist -->
			<li><a href={ingredientPath(ingredient.id)}>{ingredient.name}</a></li>
		{/each}
	</ul>
{:else}
	<p>Nessun ingrediente.</p>
{/if}
