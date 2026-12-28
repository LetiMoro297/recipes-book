<script lang="ts">
	import CostSigns from './CostSigns.svelte';
	import { ingredientCardId } from './ingredient-card-state.svelte.ts';
	import { orderAllergens } from './ingredient-view.ts';
	import { allergenLabels, dietLabel, ingredientLinkLabel } from './labels.ts';
	import type { IngredientCardData } from './server/catalog.ts';
	import { ingredientPath, photoPath } from './urls.ts';

	// `contentRem` is the width of the centred content the card sits beside.
	let { ingredient, contentRem }: { ingredient: IngredientCardData; contentRem: number } = $props();
	const photo = $derived(photoPath('ingredients', ingredient));
	const badge = $derived(dietLabel(ingredient.diet, 'm'));
</script>

<section
	id={ingredientCardId}
	class="card beside"
	data-diet={ingredient.diet}
	tabindex="-1"
	aria-labelledby="ingredient-card-title"
	style:--half="{contentRem / 2}rem"
>
	<h2 id="ingredient-card-title">{ingredient.name}</h2>

	{#if photo}
		<div class="photo"><img src={photo} alt={ingredient.name} /></div>
	{/if}

	<p>{ingredient.categoryName}</p>
	{#if badge}<p><span class="badge">{badge[0].toUpperCase() + badge.slice(1)}</span></p>{/if}

	<CostSigns cost={ingredient.cost} />

	{#if ingredient.allergens.length}
		<span class="label">Allergeni</span>
		<ul>
			{#each orderAllergens(ingredient.allergens) as allergen (allergen)}
				<li>{allergenLabels[allergen]}</li>
			{/each}
		</ul>
	{/if}

	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
	<a href={ingredientPath(ingredient.id)}>
		{ingredientLinkLabel} <span aria-hidden="true">→</span>
	</a>
</section>

<style>
	/* Right of the content, leaving the corner of the back arrow free. */
	.beside {
		position: fixed;
		top: 50%;
		left: calc(50% + var(--half) + 1rem);
		translate: 0 -50%;
		width: 16rem;
		/* Of the viewport, as the card is fixed. */
		max-height: calc(100% - 10rem);
		overflow: auto;
		overflow-wrap: anywhere;
	}
	.beside:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
	.photo {
		width: 70%;
	}
	.label {
		font-weight: 600;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0.25rem 0 0.5rem;
		padding: 0;
		list-style: none;
	}
	p {
		margin: 0.5rem 0;
	}
	a {
		display: inline-block;
		margin-top: 0.75rem;
		font-family: var(--font-serif);
		font-weight: 600;
		color: var(--accent-ink);
	}
</style>
