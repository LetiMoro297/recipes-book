<script lang="ts">
	import { untrack } from 'svelte';
	import {
		addEntryLabels,
		cancelLabel,
		completeLabel,
		confirmRemoveLabel,
		downLabel,
		editLabel,
		emptyListLabels,
		newMark,
		nextLabel,
		previousLabel,
		progressLabel,
		removeLabel,
		toCompleteLabel,
		upLabel
	} from '../labels.ts';
	import MissingMark from '../MissingMark.svelte';
	import { entryPath } from './flow.ts';
	import type { EntryScreen, Screen } from './flow.ts';
	import { maxEntries } from './limits.ts';
	import {
		entriesOf,
		entryFieldsOf,
		isGrouped,
		listProblem,
		moveEntry,
		removeEntry
	} from './lists.ts';
	import type { ListKey } from './lists.ts';
	import type { ScreenProps } from './screens.ts';
	import { entryRows } from './wizard.ts';

	let {
		screen,
		flow,
		draft,
		choices,
		progress,
		onleave,
		onchange = () => {},
		...initial
	}: ScreenProps & {
		/** The entry whose removal waits for a confirmation (tests). */
		confirming?: number;
		/** Whether the error shows from the start (tests). */
		touched?: boolean;
	} = $props();

	// The page creates a new screen for each step, so these are fixed for its life.
	const { field } = untrack(() => screen as Extract<Screen, { type: 'list' }>);
	const list = field.key as ListKey;
	let confirming = $state(untrack(() => initial.confirming));
	let touched = $state(untrack(() => initial.touched ?? false));

	const rows = $derived(entryRows(list, draft, choices));
	const error = $derived(touched ? listProblem(field, draft, choices) : undefined);
	const addPath = $derived(
		entryPath(
			flow,
			list,
			entriesOf(draft, list).length + 1,
			entryFieldsOf(field, {}, isGrouped(draft, list))[0].key
		)
	);
	const pathOf = (s: EntryScreen) => entryPath(flow, s.entry.list, s.entry.number, s.field.key);

	function next(e: SubmitEvent) {
		e.preventDefault();
		touched = true;
		if (!listProblem(field, draft, choices)) onleave('next', draft);
	}
	function remove(number: number) {
		confirming = undefined;
		onchange(removeEntry(draft, list, number));
	}
	const move = (number: number, by: -1 | 1) => onchange(moveEntry(draft, list, number, by));
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; the paths come from urls.ts -->
<form onsubmit={next} novalidate>
	<h1 id="question">{field.question}</h1>
	<p id="hint" class="hint">{field.hint}</p>

	{#if rows.length}
		<ol class="entries">
			{#each rows as row (row.number)}
				<li>
					<p class="entry">
						{#if row.group}<span class="group">{row.group}</span>{/if}
						<span class="text">{row.text}</span>
						{#if row.missing}<MissingMark />{/if}
						{#if row.isNew}<span class="mark">{newMark}</span>{/if}
					</p>
					{#if row.problem}
						<p class="problem">
							{toCompleteLabel(row.problem.question)}
							<a href={pathOf(row.problem.screen)}>{completeLabel}</a>
						</p>
					{/if}
					<div class="actions">
						<a class="action" href={pathOf(row.screen)}>{editLabel}</a>
						<button type="button" disabled={row.number === 1} onclick={() => move(row.number, -1)}>
							{upLabel}
						</button>
						<button
							type="button"
							disabled={row.number === rows.length}
							onclick={() => move(row.number, 1)}
						>
							{downLabel}
						</button>
						{#if confirming === row.number}
							<button type="button" onclick={() => remove(row.number)}>{confirmRemoveLabel}</button>
							<button type="button" onclick={() => (confirming = undefined)}>{cancelLabel}</button>
						{:else}
							<button type="button" onclick={() => (confirming = row.number)}>{removeLabel}</button>
						{/if}
					</div>
				</li>
			{/each}
		</ol>
	{:else}
		<p class="empty">{emptyListLabels[list]}</p>
	{/if}
	{#if entriesOf(draft, list).length < maxEntries}
		<p><a class="add" href={addPath}>{addEntryLabels[list]}</a></p>
	{/if}
	{#if error}<p id="answer-error" class="error" role="alert">{error}</p>{/if}

	{#if progress}
		<p class="progress">
			{progressLabel(progress.index, progress.total)}
			<progress value={progress.index} max={progress.total}></progress>
		</p>
	{/if}
	<div class="buttons">
		<button type="button" onclick={() => onleave('back', draft)}>{previousLabel}</button>
		<button type="submit">{nextLabel}</button>
	</div>
</form>

<style>
	.hint {
		margin-top: -0.5rem;
	}
	.entries {
		padding-left: 1.5rem;
	}
	.entries li {
		border-bottom: 1px solid var(--color-line);
		padding: 0.5rem 0;
	}
	.entry,
	.problem {
		margin: 0 0 0.5rem;
		overflow-wrap: anywhere;
	}
	.text {
		white-space: pre-wrap;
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
		color: var(--color-accent);
		font-size: 0.85rem;
	}
	.problem,
	.error {
		color: var(--color-accent);
		font-weight: 600;
	}
	a {
		color: var(--color-accent);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.progress {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-top: 1.5rem;
		font-size: 0.9rem;
	}
	progress {
		flex: 1;
		min-width: 8rem;
		accent-color: var(--color-accent);
	}
	.buttons {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	button,
	.action {
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		background: none;
		color: var(--color-accent);
		font: inherit;
		text-decoration: none;
		cursor: pointer;
	}
	button:disabled {
		border-color: var(--color-line);
		color: var(--color-line);
		cursor: default;
	}
	button[type='submit'] {
		background: var(--color-accent);
		color: var(--color-paper);
	}
</style>
