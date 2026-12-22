<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		editLabel,
		fixLabel,
		newMark,
		photoFileLabel,
		photoHintLabel,
		previousLabel,
		saveFailedLabel,
		saveIngredientLabel,
		saveRecipeLabel,
		skippedAnswer,
		summaryTitle
	} from '../labels.ts';
	import { addEntryPath, addScreenPath } from '../urls.ts';
	import { entryScreen, isEntryList, screenById } from './flow.ts';
	import { pendingOf } from './lists.ts';
	import type { PageError } from './page-error.ts';
	import type { ScreenProps } from './screens.ts';
	import { idFromName } from './id.ts';
	import { summaryRows } from './wizard.ts';

	let { flow, draft, choices, onleave, errors = [], onsaved, photoFolders }: ScreenProps = $props();

	const rows = $derived(summaryRows(flow, draft, choices));
	const pending = $derived(flow.kind === 'recipe' ? pendingOf(draft, choices) : []);
	const title = $derived(idFromName(String(draft.title ?? '')));

	/** The screen that fixes an error: its entry's own screen when it names one, else the screen of its field. */
	function fixPath(e: PageError) {
		if (!e.field) return;
		if (
			e.entry &&
			isEntryList(e.field) &&
			entryScreen(e.field, e.entry.number, e.entry.field, draft)
		)
			return addEntryPath(flow.kind, e.field, e.entry.number, e.entry.field);
		if (screenById(flow, e.field)) return addScreenPath(flow.kind, e.field);
	}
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

{#if photoFolders && flow.kind === 'recipe'}
	<section class="photos">
		<p>{photoHintLabel}</p>
		<ul>
			<li>{photoFileLabel(`${photoFolders.recipe}/${title}`)}</li>
			{#each pending as p (p.id)}
				<li>{photoFileLabel(`${photoFolders.ingredient}/${p.id}`)}</li>
			{/each}
		</ul>
	</section>
{/if}

{#if errors.length}
	<div class="errors" role="alert">
		<p>{saveFailedLabel(flow.kind)}</p>
		<ul>
			{#each errors as e, i (i)}
				{@const path = fixPath(e)}
				<li>
					<span class="message">{e.message}</span>
					{#if path}<a href={path}>{fixLabel}</a>{/if}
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
		<button type="submit">
			{flow.kind === 'recipe' ? saveRecipeLabel : saveIngredientLabel}
		</button>
	</div>
</form>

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
	.photos {
		margin-top: 1.5rem;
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
