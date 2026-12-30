<script lang="ts">
	import type { SubmitFunction } from './$types';
	import { applyAction, enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { entrySources } from '../../lib/add-content/new-entries.ts';
	import {
		downLabel,
		editEntryLabel,
		editLabel,
		emptyEntriesLabel,
		listsTitle,
		listTitles,
		moveDownLabel,
		moveUpLabel,
		upLabel,
		usesLabel
	} from '../../lib/labels.ts';
	import { pageTitle } from '../../lib/site.ts';
	import { listEntryPath, listWords } from '../../lib/urls.ts';

	let { data } = $props();

	// Not the default update, which resets the focus: it goes back to the pressed button, or to the other one of the
	// row when that is now disabled.
	const move: SubmitFunction =
		({ formElement, submitter }) =>
		async ({ result }) => {
			if (result.type !== 'success') return applyAction(result);
			await invalidateAll();
			const pressed = submitter as HTMLButtonElement;
			const target = pressed.disabled
				? formElement.querySelector<HTMLButtonElement>('button:enabled')
				: pressed;
			target?.focus();
		};
</script>

<svelte:head>
	<title>{pageTitle(listsTitle)}</title>
</svelte:head>

<h1>{listsTitle}</h1>

{#each entrySources as source (source)}
	{@const entries = data.lists[source]}
	<h2 id={listWords[source]}>{listTitles[source]}</h2>
	{#if entries.length}
		<ul>
			{#each entries as { id, name, plural, uses, deletedUses }, i (id)}
				<li>
					<span>
						<strong>{name}{plural ? ` (${plural})` : ''}</strong><br />{usesLabel(
							source,
							uses,
							deletedUses
						)}
					</span>
					<div class="controls">
						{#if source === 'courses' || source === 'categories'}
							<form method="post" action="?/move#{listWords[source]}" use:enhance={move}>
								<input type="hidden" name="list" value={listWords[source]} />
								<input type="hidden" name="id" value={id} />
								<button
									name="direction"
									value="up"
									aria-label={moveUpLabel(name)}
									disabled={i === 0}
								>
									{upLabel}
								</button>
								<button
									name="direction"
									value="down"
									aria-label={moveDownLabel(name)}
									disabled={i === entries.length - 1}
								>
									{downLabel}
								</button>
							</form>
						{/if}
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
						<a href={listEntryPath(source, id)} aria-label={editEntryLabel(name)}>{editLabel}</a>
					</div>
				</li>
			{/each}
		</ul>
	{:else}
		<p>{emptyEntriesLabel}</p>
	{/if}
{/each}

<style>
	ul {
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--color-line);
	}
	li span {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.controls,
	form {
		display: flex;
		gap: 0.5rem;
	}
	.controls {
		margin-left: auto;
	}
	button,
	a {
		padding: 0.6rem 1rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		background: none;
		color: var(--color-accent);
		font: inherit;
		text-decoration: none;
		cursor: pointer;
	}
	button:disabled {
		opacity: 0.4;
		cursor: default;
	}
</style>
