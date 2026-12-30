<script lang="ts">
	import Difficulty from './Difficulty.svelte';
	import MissingMark from './MissingMark.svelte';
	import { orderAllergens } from './ingredient-view.ts';
	import { allergenLabels, incompleteAllergensLabel, recipeLinkLabel } from './labels.ts';
	import { formatMinutes } from './recipe-view.ts';
	import type { Card } from './server/catalog.ts';
	import { ingredientPath, photoPath, recipePath } from './urls.ts';

	let {
		card,
		oningredient
	}: {
		card: Card;
		oningredient?: (event: MouseEvent & { currentTarget: HTMLElement }, id: string) => void;
	} = $props();
	const photo = $derived(photoPath('recipes', card));
	const missing = $derived(card.missingIngredients.length > 0);
</script>

<article class="card" data-diet={card.diet} data-missing={missing ? '' : undefined}>
	<h2 id="card-title">{card.title}</h2>

	{#if photo}
		<div class="photo"><img src={photo} alt={card.title} /></div>
	{/if}

	<span class="label">Ingredienti</span>
	<ul>
		{#each card.ingredients as ingredient (ingredient.id)}
			<li>
				<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
				<a
					href={ingredientPath(ingredient.id)}
					data-ingredient-name
					onclick={ingredient.missing ? undefined : (e) => oningredient?.(e, ingredient.id)}
				>
					{ingredient.name}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</li>
		{/each}
	</ul>

	<div class="line">
		<span class="label">Preparazione</span>
		<span>{formatMinutes(card.prepMinutes)}</span>
		{#if card.cookMinutes !== null}
			<span class="label">Cottura</span>
			<span>{formatMinutes(card.cookMinutes)}</span>
		{/if}
	</div>

	{#if card.tools.length}
		<div class="line">
			<span class="label">Strumenti</span>
			<ul>
				{#each card.tools as tool (tool)}<li>{tool}</li>{/each}
			</ul>
		</div>
	{/if}

	<Difficulty level={card.difficulty} />

	<p>{card.courseName}</p>

	{#if card.allergens.length || missing}
		<div class="line">
			<span class="label">Allergeni</span>
			{#if missing}<MissingMark />{/if}
			<ul>
				{#each orderAllergens(card.allergens) as allergen (allergen)}
					<li>{allergenLabels[allergen]}</li>
				{/each}
			</ul>
		</div>
	{/if}
	{#if card.unstatedAllergens.length}
		<p>{incompleteAllergensLabel(card.unstatedAllergens)}</p>
	{/if}

	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
	<a class="recipe" href={recipePath(card.id)}>
		{recipeLinkLabel} <span aria-hidden="true">→</span>
	</a>
</article>

<style>
	.card {
		width: 100%;
		max-width: 32rem;
		max-height: 100%;
		overflow: auto;
	}
	.photo {
		width: 45%;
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
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 0.75rem;
		margin: 0.5rem 0;
	}
	.line ul {
		margin: 0;
	}
	p {
		margin: 0.5rem 0;
	}
	.recipe {
		display: inline-block;
		margin-top: 0.75rem;
		font-family: var(--font-serif);
		font-weight: 600;
		color: var(--accent-ink);
	}
</style>
