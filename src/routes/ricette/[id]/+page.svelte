<script lang="ts">
	import { getContext } from 'svelte';
	import Difficulty from '../../../lib/Difficulty.svelte';
	import IngredientCard from '../../../lib/IngredientCard.svelte';
	import PhotoFrame from '../../../lib/PhotoFrame.svelte';
	import { discardEdit } from '../../../lib/add-content/draft-store.ts';
	import { fadeBackKey, ingredientCardState } from '../../../lib/ingredient-card-state.svelte.ts';
	import { orderAllergens } from '../../../lib/ingredient-view.ts';
	import {
		allergenLabels,
		incompleteAllergensLabel,
		cancelLabel,
		closeShoppingListLabel,
		confirmDeleteRecipeLabel,
		deleteLabel,
		deleteRecipeQuestion,
		dietLabel,
		editLabel,
		irreversibleLabel,
		shoppingListLabel
	} from '../../../lib/labels.ts';
	import {
		commitServings,
		digitsOnly,
		formatAmount,
		formatMinutes,
		groupRuns,
		maxServings,
		minServings,
		scaleQuantity,
		sortedByName
	} from '../../../lib/recipe-view.ts';
	import { shoppingList } from '../../../lib/shopping-list.ts';
	import { pageTitle } from '../../../lib/site.ts';
	import { editScreenPath, ingredientPath, photoPath, summaryId } from '../../../lib/urls.ts';

	let { data } = $props();
	const recipe = $derived(data.recipe);
	const badge = $derived(dietLabel(recipe.diet, 'f'));
	// Writable deriveds: they start again at the servings of the recipe when another one is shown.
	let servings = $derived(recipe.servings);
	let text = $derived(String(recipe.servings));
	const rows = $derived(shoppingList(recipe.ingredients, servings, recipe.servings));
	// Groups are all or none per recipe (content validation). The lines of each run are sorted by name, with or without groups.
	const grouped = $derived(recipe.ingredients.some((line) => line.group !== null));
	let closeButton: HTMLButtonElement | undefined = $state();
	// SvelteKit's focus reset after a navigation picks any [autofocus], hidden too: with JavaScript the button of
	// the deletion has it only while the confirmation is open.
	let keepButton: HTMLButtonElement | undefined = $state();
	$effect(() => {
		if (keepButton) keepButton.autofocus = false;
	});

	// The ingredient card beside the page column (42rem); it goes with the recipe.
	const beside = ingredientCardState(42);
	const ingredient = $derived(data.ingredients.find((i) => i.id === beside.id));
	const recipeId = $derived(recipe.id);
	$effect(() => {
		if (recipeId) return beside.close;
	});
	const fadeBack = getContext<((faded: boolean) => void) | undefined>(fadeBackKey);
	$effect(() => {
		fadeBack?.(!!ingredient);
		return () => fadeBack?.(false);
	});
	const onclick = (e: MouseEvent) => {
		if (beside.id) beside.clickOutside(e);
	};
	// Without an ingredient card the key is left to the shopping list.
	const onkeydown = (e: KeyboardEvent) => {
		if (e.key !== 'Escape' || !beside.id) return;
		e.preventDefault();
		beside.escape();
	};

	/** The quantity and unit of a line at the chosen servings. */
	const amount = (line: (typeof recipe.ingredients)[number]) => {
		if (line.quantity === null) return '';
		return formatAmount(scaleQuantity(line.quantity, servings, recipe.servings), line.unit);
	};
	// The sheet opens with its close button focused, as the side menu does.
	const ontoggle = (event: ToggleEvent) => {
		if (event.newState === 'open') closeButton?.focus();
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

<svelte:window {onclick} {onkeydown} onresize={beside.resize} />

<svelte:head>
	<title>{pageTitle(recipe.title)}</title>
</svelte:head>

<article data-diet={recipe.diet}>
	<PhotoFrame src={photoPath('recipes', recipe)} alt={recipe.title} ratio="4 / 3" />

	<p class="meta">
		<span>{recipe.courseName}</span>
		{#if badge}<span class="badge">{badge[0].toUpperCase() + badge.slice(1)}</span>{/if}
		{#if data.canEdit}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
			<a class="edit" href={editScreenPath('recipe', recipe.id, summaryId)}>{editLabel}</a>
		{/if}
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
		<div class="line"><span class="label">Ideatore</span> <span>{recipe.source}</span></div>
	{/if}
	{#if recipe.link}
		<div class="line">
			<span class="label">Link</span>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
			<a href={recipe.link} target="_blank" rel="noopener noreferrer">
				{new URL(recipe.link).host.replace(/^www\./, '')}
			</a>
		</div>
	{/if}
	<div class="line"><span class="label">Autore</span> <span>{recipe.author}</span></div>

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
	{#if recipe.unstatedAllergens.length}
		<p>{incompleteAllergensLabel(recipe.unstatedAllergens)}</p>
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
	{#if grouped}
		<div class="shopping">
			<button type="button" popovertarget="shopping-list">
				<span aria-hidden="true">🛒</span>
				{shoppingListLabel}
			</button>
		</div>
		<section id="shopping-list" popover aria-labelledby="shopping-list-title" {ontoggle}>
			<div class="sheet-head">
				<h2 id="shopping-list-title">{shoppingListLabel}</h2>
				<button
					bind:this={closeButton}
					type="button"
					aria-label={closeShoppingListLabel}
					popovertarget="shopping-list"
					popovertargetaction="hide"
				>
					<span aria-hidden="true">✕</span>
				</button>
			</div>
			<ul>
				{#each rows as row (row.id)}
					<li>
						{row.name}
						{#if row.amount}<span class="amount">{row.amount}</span>{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
	{#each groupRuns(recipe.ingredients) as run (run.start)}
		{#if run.group !== null}<h3 class="group">{run.group}</h3>{/if}
		<ul class="ingredients">
			{#each sortedByName(run.items) as line, i (i)}
				<li>
					<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
					<a
						href={ingredientPath(line.id)}
						data-ingredient-name
						onclick={(e) => beside.open(e, line.id)}
					>
						{line.name}
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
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

	{#if data.isOwner}
		<div class="delete">
			<button type="button" popovertarget="delete-recipe">{deleteLabel}</button>
		</div>
		<div
			id="delete-recipe"
			popover
			role="dialog"
			aria-labelledby="delete-recipe-title"
			onbeforetoggle={(e) => (keepButton!.autofocus = e.newState === 'open')}
		>
			<h2 id="delete-recipe-title">{deleteRecipeQuestion(recipe.title)}</h2>
			<p>{irreversibleLabel}</p>
			<form
				method="POST"
				action="?/delete"
				onsubmit={() => discardEdit(localStorage, 'recipe', recipe.id)}
			>
				<button type="submit">{confirmDeleteRecipeLabel}</button>
				<!-- Focused when the popover opens, so that Enter does not delete. -->
				<!-- svelte-ignore a11y_autofocus -->
				<button
					bind:this={keepButton}
					type="button"
					popovertarget="delete-recipe"
					popovertargetaction="hide"
					autofocus
				>
					{cancelLabel}
				</button>
			</form>
		</div>
	{/if}
</article>

{#if ingredient}
	<IngredientCard {ingredient} contentRem={beside.contentRem} />
{/if}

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
	/* At the end of the line, and tall enough to tap. */
	.edit {
		margin-left: auto;
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		color: var(--color-accent);
		text-decoration: none;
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
	.delete {
		display: flex;
		justify-content: flex-end;
		margin-top: 3rem;
	}
	.delete button,
	#delete-recipe button {
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		background: none;
		color: var(--color-accent);
		font: inherit;
		cursor: pointer;
	}
	#delete-recipe {
		width: min(26rem, 90vw);
		margin: auto;
		padding: 1.25rem;
		border: 1px solid var(--color-line);
		border-radius: 4px;
		background: var(--color-paper);
		color: var(--color-ink);
	}
	#delete-recipe::backdrop {
		background: var(--color-ink);
		opacity: 0.25;
	}
	#delete-recipe h2 {
		margin: 0;
		padding: 0;
		border: 0;
		font-size: 1.25rem;
	}
	#delete-recipe form {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.shopping {
		display: flex;
		justify-content: flex-end;
		margin: 0.5rem 0 0;
	}
	.shopping button {
		padding: 0.25rem 0.75rem;
		border: 1px solid var(--accent);
		border-radius: 0.25rem;
		background: var(--accent-soft);
		color: var(--color-ink);
		font: inherit;
		cursor: pointer;
	}
	/* A sheet torn from a notebook, drawn in CSS: ruled lines, a column of holes, a ragged right edge. */
	#shopping-list {
		--row: 2rem;
		width: min(26rem, 90vw);
		max-height: 80dvh;
		margin: auto;
		padding: 0 1rem 0 3.25rem;
		border: none;
		color: var(--color-ink);
		background-color: var(--color-paper);
		/* One rule per row; `local` makes the rules scroll with the text. */
		background-image: repeating-linear-gradient(
			transparent 0 calc(var(--row) - 1px),
			var(--color-line) calc(var(--row) - 1px) var(--row)
		);
		background-attachment: local;
		/* One hole per row in the left column; the rest of the sheet is opaque. */
		mask-image:
			radial-gradient(
				circle at 1rem calc(var(--row) / 2),
				transparent 0.35rem,
				var(--color-ink) 0.4rem
			),
			linear-gradient(to right, transparent 2rem, var(--color-ink) 2rem);
		mask-size:
			2rem var(--row),
			100% 100%;
		mask-repeat: repeat-y, no-repeat;
		clip-path: polygon(
			0 0,
			97% 0,
			100% 4%,
			96% 9%,
			99% 15%,
			97% 22%,
			100% 30%,
			96% 37%,
			99% 44%,
			97% 52%,
			100% 59%,
			96% 66%,
			99% 74%,
			97% 81%,
			100% 88%,
			96% 94%,
			98% 100%,
			0 100%
		);
		overflow-y: auto;
	}
	#shopping-list::backdrop {
		background: var(--color-ink);
		opacity: 0.25;
	}
	.sheet-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: var(--row);
	}
	#shopping-list h2 {
		margin: 0;
		padding: 0;
		border: 0;
		font-size: 1.25rem;
		line-height: var(--row);
	}
	#shopping-list ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	#shopping-list li {
		line-height: var(--row);
	}
	.amount {
		font-weight: 600;
	}
	.sheet-head button {
		width: 2.25rem;
		height: var(--row);
		padding: 0;
		border: none;
		background: none;
		color: var(--color-ink);
		font-size: 1.25rem;
		line-height: 1;
		cursor: pointer;
	}
	.sheet-head button:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
</style>
