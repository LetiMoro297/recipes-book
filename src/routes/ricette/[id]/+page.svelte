<script lang="ts">
	import BackLink from '../../../lib/BackLink.svelte';
	import Difficulty from '../../../lib/Difficulty.svelte';
	import PhotoFrame from '../../../lib/PhotoFrame.svelte';
	import { orderAllergens } from '../../../lib/ingredient-view.ts';
	import { allergenLabels, cardLinkLabel, dietLabel } from '../../../lib/labels.ts';
	import {
		commitServings,
		digitsOnly,
		formatMinutes,
		formatQuantity,
		groupRuns,
		maxServings,
		minServings,
		roundQuantity,
		scaleQuantity,
		unitText
	} from '../../../lib/recipe-view.ts';
	import { pageTitle } from '../../../lib/site.ts';
	import { cardPath, ingredientPath, photoPath } from '../../../lib/urls.ts';

	let { data } = $props();
	const recipe = $derived(data.recipe);
	const badge = $derived(dietLabel(recipe.diet, 'f'));
	// Writable deriveds: they start again at the servings of the recipe when another one is shown.
	let servings = $derived(recipe.servings);
	let text = $derived(String(recipe.servings));

	/** The quantity and unit of a line at the chosen servings. */
	const amount = (line: (typeof recipe.ingredients)[number]) => {
		if (line.quantity === null) return '';
		const rounded = roundQuantity(scaleQuantity(line.quantity, servings, recipe.servings));
		return [formatQuantity(rounded), line.unit && unitText(line.unit, rounded)]
			.filter(Boolean)
			.join(' ');
	};
	const change = (by: number) => {
		servings += by;
		text = String(servings);
	};
	const typed = (e: Event & { currentTarget: HTMLInputElement }) => {
		text = e.currentTarget.value = digitsOnly(e.currentTarget.value);
		servings = commitServings(text, servings);
	};
	const commit = () => (text = String((servings = commitServings(text, servings))));
</script>

<svelte:head>
	<title>{pageTitle(recipe.title)}</title>
</svelte:head>

<BackLink href={cardPath(recipe.id)} label={cardLinkLabel} />

<article data-diet={recipe.diet}>
	<PhotoFrame src={photoPath('recipes', recipe)} alt={recipe.title} ratio="4 / 3" />

	<p class="meta">
		<span>{recipe.courseName}</span>
		{#if badge}<span class="badge">{badge[0].toUpperCase() + badge.slice(1)}</span>{/if}
	</p>
	<h1>{recipe.title}</h1>
	<p>{recipe.description}</p>

	<Difficulty level={recipe.difficulty} />

	<div class="line">
		<span class="label">Preparazione</span>
		<span>{formatMinutes(recipe.prepMinutes)}</span>
		{#if recipe.cookMinutes !== null}
			<span class="label">Cottura</span>
			<span>{formatMinutes(recipe.cookMinutes)}</span>
		{/if}
	</div>

	{#if recipe.source}
		<div class="line"><span class="label">Fonte</span> <span>{recipe.source}</span></div>
	{/if}

	{#if recipe.allergens.length}
		<div class="line">
			<span class="label">Allergeni</span>
			<ul>
				{#each orderAllergens(recipe.allergens) as allergen (allergen)}
					<li>{allergenLabels[allergen]}</li>
				{/each}
			</ul>
		</div>
	{/if}

	<div class="heading">
		<h2>Ingredienti</h2>
		<div class="servings">
			<label for="servings">Persone</label>
			<button
				type="button"
				aria-label="Una persona in meno"
				disabled={servings <= minServings}
				onclick={() => change(-1)}
			>
				−
			</button>
			<input
				id="servings"
				type="text"
				inputmode="numeric"
				value={text}
				oninput={typed}
				onblur={commit}
				onkeydown={(e) => e.key === 'Enter' && commit()}
			/>
			<button
				type="button"
				aria-label="Una persona in più"
				disabled={servings >= maxServings}
				onclick={() => change(1)}
			>
				+
			</button>
		</div>
	</div>
	{#each groupRuns(recipe.ingredients) as run (run.start)}
		{#if run.group !== null}<h3 class="group">{run.group}</h3>{/if}
		<ul class="ingredients">
			{#each run.items as line, i (i)}
				<li>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
					<a href={ingredientPath(line.id)}>{line.name}</a>
					{#if line.quantity !== null}<span class="quantity">{amount(line)}</span>{/if}
					{#if line.note}<small>{line.note}</small>{/if}
				</li>
			{/each}
		</ul>
	{/each}

	{#if recipe.tools.length}
		<h2>Strumenti</h2>
		<ul class="tools">
			{#each recipe.tools as tool (tool)}<li>{tool}</li>{/each}
		</ul>
	{/if}

	<h2>Procedimento</h2>
	{#each groupRuns(recipe.steps) as run (run.start)}
		{#if run.group !== null}<p class="group"><strong>{run.group}</strong></p>{/if}
		<ol class="steps" start={run.start + 1}>
			{#each run.items as step, i (i)}<li>{step.text}</li>{/each}
		</ol>
	{/each}

	{#if recipe.notes}
		<h2>Note</h2>
		<p class="notes">{recipe.notes}</p>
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
	.line {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0.5rem 0;
	}
	.label {
		font-weight: 600;
	}
	.line ul,
	.tools {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0 1rem;
		margin-top: 2rem;
		border-bottom: 1px solid var(--color-line);
	}
	.heading h2 {
		margin: 0;
		border: 0;
	}
	.servings {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0;
	}
	.servings button,
	.servings input {
		height: 2.25rem;
		border: 1px solid var(--accent);
		border-radius: 0.25rem;
		background: var(--accent-soft);
		color: var(--color-ink);
		font: inherit;
	}
	.servings button {
		width: 2.25rem;
		cursor: pointer;
		font-weight: 700;
	}
	.servings button:disabled {
		cursor: default;
		opacity: 0.4;
	}
	.servings input {
		width: 3rem;
		text-align: center;
	}
	.ingredients {
		margin: 0.5rem 0;
		padding: 0;
		list-style: none;
	}
	.ingredients li {
		padding: 0.25rem 0;
		border-bottom: 1px dotted var(--color-line);
	}
	.quantity {
		margin-left: 0.5rem;
		font-weight: 600;
	}
	small {
		margin-left: 0.5rem;
		font-size: 0.875rem;
	}
	.group {
		margin: 1.25rem 0 0;
		color: var(--color-accent);
		font-family: var(--font-serif);
		font-size: 1.05rem;
	}
	.steps li {
		margin: 0.5rem 0;
		white-space: pre-line;
	}
	.notes {
		white-space: pre-line;
	}
</style>
