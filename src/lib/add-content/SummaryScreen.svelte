<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		editLabel,
		fixLabel,
		previousLabel,
		recipeNotFinishedNote,
		saveFailedLabel,
		saveIngredientLabel,
		summaryTitle
	} from '../labels.ts';
	import { addScreenPath } from '../urls.ts';
	import { screenById } from './flow.ts';
	import type { ScreenProps } from './screens.ts';
	import { summaryRows } from './wizard.ts';

	let { flow, draft, choices, onleave, errors = [], onsaved }: ScreenProps = $props();

	const rows = $derived(summaryRows(flow, draft, choices));
	const fixable = (field?: string) => (field && screenById(flow, field) ? field : undefined);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; the paths come from urls.ts -->
<h1>{summaryTitle}</h1>
<dl>
	{#each rows as row (row.screen.id)}
		<div>
			<dt>{row.label}</dt>
			<dd>
				<span class="answer">{row.text}</span>
				<a href={addScreenPath(flow.kind, row.screen.id)}>{editLabel}</a>
			</dd>
		</div>
	{/each}
</dl>

{#if flow.kind === 'recipe'}
	<p class="note">{recipeNotFinishedNote}</p>
	<div class="buttons">
		<button type="button" onclick={() => onleave('back', draft)}>{previousLabel}</button>
	</div>
{:else}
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
		min-height: 2.75rem;
		padding: 0.5rem 1.25rem;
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
