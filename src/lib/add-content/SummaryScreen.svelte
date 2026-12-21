<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		editLabel,
		newMark,
		pendingIngredientsLabel,
		skippedAnswer,
		fixLabel,
		previousLabel,
		recipeNotFinishedNote,
		saveFailedLabel,
		saveIngredientLabel,
		summaryTitle
	} from '../labels.ts';
	import { addEntryPath, addScreenPath } from '../urls.ts';
	import { pendingOf } from './lists.ts';
	import { screenById } from './flow.ts';
	import type { ScreenProps } from './screens.ts';
	import { summaryRows } from './wizard.ts';

	let { flow, draft, choices, onleave, errors = [], onsaved }: ScreenProps = $props();

	const rows = $derived(summaryRows(flow, draft, choices));
	const pending = $derived(flow.kind === 'recipe' ? pendingOf(draft, choices) : []);
	const fixable = (field?: string) => (field && screenById(flow, field) ? field : undefined);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; the paths come from urls.ts -->
<h1>{summaryTitle}</h1>
<dl>
	{#each rows as row (row.screen.id)}
		<div>
			<dt>{row.label}</dt>
			<dd>
				{#if row.entries}
					{#if row.entries.length}
						<ol class="answer">
							{#each row.entries as e (e.number)}
								<li>
									<span>
										{#if e.group}<span class="group">{e.group}</span>{/if}
										{e.text}
										{#if e.isNew}<span class="mark">{newMark}</span>{/if}
									</span>
									<a
										href={addEntryPath(
											flow.kind,
											e.screen.entry.list,
											e.number,
											e.screen.field.key
										)}
									>
										{editLabel}
									</a>
								</li>
							{/each}
						</ol>
					{:else}
						<span class="answer">{skippedAnswer}</span>
					{/if}
				{:else}
					<span class="answer">{row.text}</span>
				{/if}
				<a href={addScreenPath(flow.kind, row.screen.id)}>{editLabel}</a>
			</dd>
		</div>
	{/each}
</dl>
{#if pending.length}
	<p>{pendingIngredientsLabel(pending.map((p) => p.name))}</p>
{/if}

{#if errors.length}
	<div class="errors" role="alert">
		<p>{saveFailedLabel}</p>
		<ul>
			{#each errors as e, i (i)}
				{@const field = fixable(e.field)}
				<li>
					<span class="message">{e.message}</span>
					{#if field}<a href={addScreenPath(flow.kind, field)}>{fixLabel}</a>{/if}
				</li>
			{/each}
		</ul>
	</div>
{/if}
{#if flow.kind === 'recipe'}
	<p class="note">{recipeNotFinishedNote}</p>
	<div class="buttons">
		<button type="button" onclick={() => onleave('back', draft)}>{previousLabel}</button>
	</div>
{:else}
	<form
		method="POST"
		action="?/save"
		use:enhance={() =>
			async ({ result, update }) => {
				if (result.type === 'redirect') onsaved?.();
				await update();
			}}
	>
		<input type="hidden" name="draft" value={JSON.stringify(draft)} />
		<div class="buttons">
			<button type="button" onclick={() => onleave('back', draft)}>{previousLabel}</button>
			<button type="submit">{saveIngredientLabel}</button>
		</div>
	</form>
{/if}

<style>
	dl div {
		border-bottom: 1px solid var(--color-line);
		padding: 0.5rem 0;
	}
	dt {
		font-weight: 600;
	}
	dd {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin: 0;
	}
	ol.answer {
		flex: 1;
		margin: 0;
		padding-left: 1.5rem;
	}
	ol.answer li {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.group {
		display: block;
		font-weight: 600;
	}
	.mark {
		margin-left: 0.5rem;
		padding: 0 0.4rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		font-size: 0.85rem;
	}
	.answer,
	.message {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	a {
		color: var(--color-accent);
	}
	.errors {
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		padding: 0 1rem;
		color: var(--color-accent);
	}
	.errors li {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.buttons {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 1.5rem;
	}
	button {
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		background: none;
		color: var(--color-accent);
		font: inherit;
		cursor: pointer;
	}
	button[type='submit'] {
		background: var(--color-accent);
		color: var(--color-paper);
	}
</style>
