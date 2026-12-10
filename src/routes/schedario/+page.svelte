<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import IndexCard from '../../lib/IndexCard.svelte';
	import { fileCards, openCardId, titleParts } from '../../lib/card-index.ts';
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

	// Set when a tab opens the card: then the previous history entry is this box without card.
	let fromTab = false;
	$effect(() => {
		if (!open) fromTab = false;
	});

	const close = () => {
		if (fromTab) history.back();
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative
		else goto(cardIndexPath, { replace: true, reset: false });
	};
</script>

<svelte:head>
	<title>{pageTitle(cardIndexTitle)}</title>
</svelte:head>

<h1 class="sr-only">{cardIndexTitle}</h1>

<ol class="box">
	{#each groups as group (group.letter)}
		<li>
			<span class="divider"><span>{group.letter}</span></span>
			{#if group.cards.length}
				<ol>
					{#each group.cards as card (card.id)}
						{@const parts = titleParts(card.title, card.indexTitle)}
						<li>
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
							<a href={cardPath(card.id)} data-diet={card.diet} onclick={() => (fromTab = true)}>
								{parts.before}<strong>{parts.index}</strong>{parts.after}
							</a>
						</li>
					{/each}
				</ol>
			{/if}
		</li>
	{/each}
</ol>

{#if open}
	<!-- Escape arrives as `cancel`; a click on the dialog itself is a click outside the card. -->
	<dialog
		aria-labelledby="card-title"
		{@attach (dialog) => dialog.showModal()}
		oncancel={(e) => {
			e.preventDefault();
			close();
		}}
		onclick={(e) => e.target === e.currentTarget && close()}
	>
		<IndexCard card={open} />
	</dialog>
{/if}

<style>
	.box {
		margin: 1.5rem 0 0;
		padding: 0.5rem 0.75rem 1rem;
		border: 0.5rem solid var(--color-line);
		border-radius: 0.5rem;
		background: color-mix(in srgb, var(--color-line) 35%, var(--color-paper));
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
	.divider span {
		display: inline-block;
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
		background: transparent;
	}
	dialog[open] {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 0.35);
	}
</style>
