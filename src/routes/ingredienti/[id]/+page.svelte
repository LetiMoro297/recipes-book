<script lang="ts">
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
		dietLabel
	} from '../../../lib/labels.ts';
	import { pageTitle } from '../../../lib/site.ts';
	import { photoPath, recipePath } from '../../../lib/urls.ts';

	let { data } = $props();
	const ingredient = $derived(data.ingredient);
	const photo = $derived(photoPath('ingredients', ingredient));
	const badge = $derived(dietLabel(ingredient.diet, 'm'));
	const origin = $derived(visibleOrigin(ingredient.origin));
</script>

<svelte:head>
	<title>{pageTitle(ingredient.name)}</title>
</svelte:head>

<article data-diet={ingredient.diet}>
	<div class="photo">
		{#if photo}
			<img src={photo} alt={ingredient.name} />
		{:else}
			<svg viewBox="0 0 100 100" aria-hidden="true">
				<circle class="plate" cx="50" cy="50" r="40" />
				<path class="leaf" d="M30 66C28 38 48 26 72 28C74 52 58 68 30 66Z" />
				<path class="vein" d="M30 66C42 52 54 42 66 34" />
			</svg>
		{/if}
	</div>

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

	{#if ingredient.months.length}
		<ol class="season" aria-label="Stagione">
			{#each seasonCells(ingredient.months) as cell (cell.month)}
				<li class:on={cell.inSeason}>
					<span aria-hidden="true">{cell.initial}</span>
					<span class="sr-only">{cell.name}{cell.inSeason ? ' (di stagione)' : ''}</span>
				</li>
			{/each}
		</ol>
	{:else}
		<p>Tutto l'anno</p>
	{/if}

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
		--accent: var(--diet-none);
		--accent-soft: var(--diet-none-soft);
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 4px solid var(--accent);
	}
	article[data-diet='vegan'] {
		--accent: var(--diet-vegan);
		--accent-soft: var(--diet-vegan-soft);
	}
	article[data-diet='vegetarian'] {
		--accent: var(--diet-vegetarian);
		--accent-soft: var(--diet-vegetarian-soft);
	}
	.photo {
		aspect-ratio: 1 / 1;
		background: var(--accent-soft);
		border: 1px solid var(--color-line);
	}
	.photo img,
	.photo svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.photo img {
		object-fit: cover;
	}
	.plate {
		fill: var(--color-paper);
		stroke: var(--accent);
		stroke-width: 2;
	}
	.leaf {
		fill: var(--accent);
	}
	.vein {
		fill: none;
		stroke: var(--color-paper);
		stroke-width: 2;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin: 1rem 0 0;
	}
	.badge {
		padding: 0 0.6rem;
		border: 1px solid var(--accent);
		border-radius: 1rem;
		background: var(--accent-soft);
		font-size: 0.875rem;
		font-weight: 600;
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
		color: var(--color-ink);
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
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
