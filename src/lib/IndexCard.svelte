<script lang="ts">
	import Difficulty from './Difficulty.svelte';
	import { orderAllergens } from './ingredient-view.ts';
	import { allergenLabels, recipeLinkLabel } from './labels.ts';
	import { formatMinutes } from './recipe-view.ts';
	import type { Card } from './server/catalog.ts';
	import { ingredientPath, photoPath, recipePath } from './urls.ts';

	let { card }: { card: Card } = $props();
	const photo = $derived(photoPath('recipes', card));
</script>

<article class="card" data-diet={card.diet}>
	<h2 id="card-title">{card.title}</h2>

	{#if photo}
		<div class="photo"><img src={photo} alt={card.title} /></div>
	{/if}

	<span class="label">Ingredienti</span>
	<ul>
		{#each card.ingredients as ingredient (ingredient.id)}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
			<li><a href={ingredientPath(ingredient.id)}>{ingredient.name}</a></li>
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

	{#if card.allergens.length}
		<div class="line">
			<span class="label">Allergeni</span>
			<ul>
				{#each orderAllergens(card.allergens) as allergen (allergen)}
					<li>{allergenLabels[allergen]}</li>
				{/each}
			</ul>
		</div>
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
		padding: 1.25rem 1.5rem;
		border: 1px solid var(--accent);
		border-top: 6px solid var(--accent);
		border-radius: 0.25rem;
		/* Faint ruled lines, like a paper index card. */
		background:
			repeating-linear-gradient(
				transparent 0 calc(1.6rem - 1px),
				color-mix(in srgb, var(--accent) 18%, transparent) calc(1.6rem - 1px) 1.6rem
			),
			var(--accent-soft);
		box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 0.25);
		color: var(--color-ink);
	}
	h2 {
		margin: 0 0 0.75rem;
		border-bottom: 2px solid var(--accent);
	}
	.photo {
		position: relative;
		width: 45%;
		margin: 1rem 0 1.25rem 0.5rem;
		transform: rotate(-2deg);
	}
	.photo img {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border: 0.25rem solid white;
		box-shadow: 0 0.125rem 0.375rem rgb(0 0 0 / 0.25);
	}
	/* Two strips of sticky tape over the corners. */
	.photo::before,
	.photo::after {
		content: '';
		position: absolute;
		width: 3.5rem;
		height: 1.1rem;
		background: rgb(255 255 240 / 0.6);
		box-shadow: 0 0 0.125rem rgb(0 0 0 / 0.15);
	}
	.photo::before {
		top: -0.4rem;
		left: -1rem;
		transform: rotate(-35deg);
	}
	.photo::after {
		top: -0.4rem;
		right: -1rem;
		transform: rotate(35deg);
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
		color: var(--accent);
	}
</style>
