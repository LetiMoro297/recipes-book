<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { TransitionConfig } from 'svelte/transition';
	import BackButton from '../../lib/BackButton.svelte';
	import IndexCard from '../../lib/IndexCard.svelte';
	import IngredientCard from '../../lib/IngredientCard.svelte';
	import { cardMotionDuration, extractFrame } from '../../lib/card-motion.ts';
	import { dividerPosition, fileCards, openCardId, titleParts } from '../../lib/card-index.ts';
	import { ingredientCardState } from '../../lib/ingredient-card-state.svelte.ts';
	import { cardIndexTitle } from '../../lib/labels.ts';
	import { pageTitle } from '../../lib/site.ts';
	import { cardIndexPath, cardPath } from '../../lib/urls.ts';

	let { data } = $props();
	const groups = $derived(fileCards(data.cards));
	const openId = $derived(
		openCardId(
			page.url.hash,
			data.cards.map((c) => c.id)
		)
	);
	const open = $derived(data.cards.find((c) => c.id === openId));

	// The ingredient card beside the recipe card (32rem wide); it goes with the recipe card.
	const beside = ingredientCardState(32);
	const ingredient = $derived(data.ingredients.find((i) => i.id === beside.id));
	$effect(() => {
		if (openId !== undefined) return beside.close;
	});

	// The last open card: the closing card keeps its content and finds its tab.
	let shown = $state(untrack(() => open));
	$effect.pre(() => {
		if (open) shown = open;
	});

	// Set when a tab opens the card: then the previous history entry is this box without card.
	let fromTab = false;
	// Set while the card open when the page arrived has not been closed: its opening does not move.
	let arrived = untrack(() => !!open);
	$effect(() => {
		if (!open) fromTab = arrived = false;
	});

	// Not reactive: read only when a movement starts.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const tabs = new Map<string, HTMLElement>();
	const tab = (id: string) => (a: HTMLElement) => {
		tabs.set(id, a);
		return () => tabs.delete(id);
	};

	const motion = () => ({
		duration: cardMotionDuration({
			reducedMotion: prefersReducedMotion.current,
			arrived: arrived && !!open
		}),
		easing: cubicOut
	});

	// The card slides out of its tab and back in (FLIP from the tab's rectangle).
	const extract = (node: HTMLElement, id: string) => {
		const card = node.getBoundingClientRect();
		const from = tabs.get(id)?.getBoundingClientRect() ?? card;
		return {
			...motion(),
			css: (t: number) => {
				const { x, y, scale } = extractFrame(from, card, t);
				return `transform-origin: top left; transform: translate(${x}px, ${y}px) scale(${scale});`;
			}
		};
	};

	// Only the dimming fades, not the card in the dialog.
	const dim: (node: Element) => TransitionConfig = () => ({
		...motion(),
		css: (t: number) => `background-color: color-mix(in srgb, var(--dim) ${t * 100}%, transparent);`
	});

	const close = () => {
		if (fromTab) history.back();
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative
		else goto(cardIndexPath, { replace: true, reset: false });
	};

	// A click outside or Escape closes the ingredient card first, then the recipe card.
	const onclick = (e: MouseEvent) => {
		if (beside.id) beside.clickOutside(e);
		else if (e.target === e.currentTarget) close();
	};
	const onkeydown = (e: KeyboardEvent) => {
		if (e.key !== 'Escape' || !open) return;
		// No `cancel` then: Chrome may close the dialog on a second one whatever its handler does.
		e.preventDefault();
		if (e.repeat) return;
		if (beside.id) beside.escape();
		else close();
	};
</script>

<svelte:window {onkeydown} onresize={beside.resize} />

<svelte:head>
	<title>{pageTitle(cardIndexTitle)}</title>
</svelte:head>

<h1 class="sr-only">{cardIndexTitle}</h1>

<ol class="box">
	{#each groups as group (group.letter)}
		<li>
			<span class="divider" style="--p: {dividerPosition(group.letter)}">
				<span>{group.letter}</span>
			</span>
			{#if group.cards.length}
				<ol>
					{#each group.cards as card (card.id)}
						{@const parts = titleParts(card.title, card.indexTitle)}
						<li>
							<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
							<a
								href={cardPath(card.id)}
								data-diet={card.diet}
								data-missing={card.missingIngredients.length ? '' : undefined}
								{@attach tab(card.id)}
								onclick={() => (fromTab = true)}
							>
								{parts.before}<strong>{parts.index}</strong>{parts.after}
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						</li>
					{/each}
				</ol>
			{/if}
		</li>
	{/each}
</ol>

{#if open && shown}
	<!-- A click on the dialog itself is a click outside the card; `cancel` covers the other ways to dismiss. -->
	<dialog
		aria-labelledby="card-title"
		transition:dim
		{@attach (dialog) => dialog.showModal()}
		oncancel={(e) => {
			e.preventDefault();
			close();
		}}
		{onclick}
	>
		<div class="card-slot" transition:extract={shown.id}>
			<IndexCard card={shown} oningredient={beside.open} />
		</div>
		{#if ingredient}
			<IngredientCard {ingredient} contentRem={beside.contentRem} />
		{/if}
		<BackButton />
	</dialog>
{/if}

<style>
	.box {
		margin: 1.5rem 0 0;
		padding: 0.5rem 0.75rem 1rem;
		border: 0.5rem solid var(--box-wood);
		border-radius: 0.5rem;
		background: var(--box-cream);
		list-style: none;
	}
	.box ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A divider: a card edge with a raised tab holding its letter. */
	.divider {
		display: block;
		margin-top: 0.75rem;
		border-bottom: 0.25rem solid var(--color-ink);
	}
	/* --p is the letter's position (0 for A, 1 for Z): the tab moves right by p of the divider's width and
	   back by p of its own, so its left edge sits at p × (divider width − tab width). */
	.divider span {
		display: inline-block;
		margin-left: calc(var(--p) * 100%);
		translate: calc(var(--p) * -100%);
		min-width: 2.5rem;
		padding: 0.1rem 0.5rem;
		border-radius: 0.5rem 0.5rem 0 0;
		background: var(--color-ink);
		color: var(--color-paper);
		font-family: var(--font-serif);
		font-weight: 700;
		text-align: center;
	}
	/* A recipe: a card edge in its diet colour, with a raised tab holding its title. */
	.box ol li {
		position: relative;
		padding-top: 0.25rem;
	}
	.box ol a {
		display: block;
		width: fit-content;
		max-width: calc(100% - 3rem);
		padding: 0.15rem 0.75rem;
		border: 1px solid var(--accent);
		border-bottom: 0;
		border-radius: 0.5rem 0.5rem 0 0;
		background: var(--accent-soft);
		color: var(--color-ink);
		font-weight: 400;
		text-decoration: none;
	}
	.box ol a::after {
		content: '';
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		height: 0.25rem;
		background: var(--accent);
	}
	.box ol li:nth-child(3n + 2) a {
		margin-left: 1.5rem;
	}
	.box ol li:nth-child(3n) a {
		margin-left: 3rem;
	}
	.box ol a:hover {
		text-decoration: underline;
	}
	dialog {
		width: 100%;
		max-width: none;
		height: 100%;
		max-height: none;
		margin: 0;
		padding: 1rem;
		border: 0;
		--dim: rgb(0 0 0 / 0.35);
		background: var(--dim);
	}
	dialog[open] {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	dialog::backdrop {
		background: transparent;
	}
	/* While the dialog leaves, its content no longer updates: the ingredient card goes at once. */
	dialog:global([inert]) :global(#ingredient-card) {
		display: none;
	}
	/* Keeps the card's sizing: up to 32rem wide, a tall card scrolls inside. */
	.card-slot {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 32rem;
		max-height: 100%;
	}
</style>
