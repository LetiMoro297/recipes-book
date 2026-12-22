<script lang="ts">
	import BackLink from '../../../lib/BackLink.svelte';
	import PhotoFrame from '../../../lib/PhotoFrame.svelte';
	import {
		costLevel,
		orderAllergens,
		seasonCells,
		visibleOrigin
	} from '../../../lib/ingredient-view.ts';
	import {
		allergenLabels,
		costLabels,
		countryFlag,
		countryName,
		dietLabel,
		ingredientsLabel
	} from '../../../lib/labels.ts';
	import { pageTitle } from '../../../lib/site.ts';
	import { ingredientsPath, photoPath, recipePath } from '../../../lib/urls.ts';

	let { data } = $props();
	const ingredient = $derived(data.ingredient);
	const photo = $derived(photoPath('ingredients', ingredient));
	const badge = $derived(dietLabel(ingredient.diet, 'm'));
	const origin = $derived(visibleOrigin(ingredient.origin));
</script>

<svelte:head>
	<title>{pageTitle(ingredient.name)}</title>
</svelte:head>

<BackLink href={ingredientsPath} label={ingredientsLabel} />

<article data-diet={ingredient.diet}>
	<PhotoFrame src={photo} alt={ingredient.name} ratio="1 / 1" />

	<p class="meta">
		<span>{ingredient.categoryName}</span>
		{#if badge}<span class="badge">{badge[0].toUpperCase() + badge.slice(1)}</span>{/if}
	</p>
	<h1>{ingredient.name}</h1>
	{#if ingredient.description}<p>{ingredient.description}</p>{/if}

	<p class="cost">
		<span aria-hidden="true">
			{#each [1, 2, 3] as n (n)}<span class:on={n <= costLevel(ingredient.cost)}>€</span>{/each}
		</span>
		<span class="sr-only">{costLabels[ingredient.cost]}</span>
	</p>

	<ol class="season" aria-label="Stagione">
		{#each seasonCells(ingredient.months) as cell (cell.month)}
			<li class:on={cell.inSeason}>
				<span aria-hidden="true">{cell.initial}</span>
				<span class="sr-only">{cell.name}{cell.inSeason ? ' (di stagione)' : ''}</span>
			</li>
		{/each}
	</ol>

	{#if origin.codes.length}
		<div class="line">
			<span class="label">Origine</span>
			<ul>
				{#each origin.codes as code (code)}
					<li><span aria-hidden="true">{countryFlag(code)}</span> {countryName(code)}</li>
				{/each}
				{#if origin.more}<li>e altri</li>{/if}
			</ul>
		</div>
	{/if}

	{#if ingredient.allergens.length}
		<div class="line">
			<span class="label">Allergeni</span>
			<ul>
				{#each orderAllergens(ingredient.allergens) as allergen (allergen)}
					<li>{allergenLabels[allergen]}</li>
				{/each}
			</ul>
		</div>
	{/if}

	{#if ingredient.recipes.length}
		<details>
			<summary>Ricette con questo ingrediente ({ingredient.recipes.length})</summary>
			<ul>
				{#each ingredient.recipes as recipe (recipe.id)}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() rejects these routes until their pages exist -->
					<li><a href={recipePath(recipe.id)}>{recipe.title}</a></li>
				{/each}
			</ul>
		</details>
	{:else}
		<p>Nessuna ricetta usa ancora questo ingrediente.</p>
	{/if}
</article>

<style>
	article {
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 4px solid var(--accent);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin: 1rem 0 0;
	}
	h1 {
		margin: 0.25rem 0;
	}
	.cost {
		margin: 0.5rem 0;
		font-size: 1.25rem;
	}
	.cost span span {
		opacity: 0.3;
	}
	.cost span span.on {
		opacity: 1;
		font-weight: 700;
	}
	.season {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		margin: 0.5rem 0;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
		text-align: center;
	}
	.season li {
		padding: 0.25rem 0;
		border: 1px solid var(--color-line);
		color: color-mix(in srgb, var(--color-ink) 65%, var(--color-paper));
	}
	.season li.on {
		border-color: var(--accent);
		background: var(--accent-soft);
		color: var(--accent-ink);
		font-weight: 700;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0.5rem 0;
	}
	.label {
		font-weight: 600;
	}
	.line ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	summary {
		cursor: pointer;
		font-weight: 600;
	}
</style>
