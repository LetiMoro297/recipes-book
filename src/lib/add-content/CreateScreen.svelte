<script lang="ts">
	import { untrack } from 'svelte';
	import {
		completeNewIngredientsError,
		createLabel,
		doneLabel,
		editLabel,
		newIngredientsHint,
		newIngredientsQuestion,
		nextLabel,
		previousLabel,
		progressLabel,
		toCompleteLabel
	} from '../labels.ts';
	import { addEntryPath } from '../urls.ts';
	import { createdFields, createdProblem } from './created.ts';
	import { answersOf, pendingOf } from './lists.ts';
	import type { ScreenProps } from './screens.ts';

	let {
		flow,
		draft,
		choices,
		progress,
		onleave,
		...initial
	}: ScreenProps & {
		/** Whether the error shows from the start (tests). */
		touched?: boolean;
	} = $props();

	const pending = $derived(pendingOf(draft, choices));
	const problems = $derived(pending.map(({ id }) => createdProblem(draft, id, choices)));
	/** The position of the first ingredient not described, or `-1` when all are. */
	const open = $derived(problems.findIndex((p) => p !== undefined));
	let touched = $state(untrack(() => initial.touched ?? false));
	const error = $derived(touched && open >= 0 ? completeNewIngredientsError : undefined);
	const first = createdFields[0].key;

	function next(e: SubmitEvent) {
		e.preventDefault();
		touched = true;
		if (open < 0) onleave('next', draft);
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; the paths come from urls.ts -->
<form onsubmit={next} novalidate>
	<h1 id="question">{newIngredientsQuestion}</h1>
	<p id="hint" class="hint">{newIngredientsHint}</p>

	<ol class="entries">
		{#each pending as p, i (p.id)}
			{@const problem = problems[i]}
			<li>
				<p class="name">{p.name}</p>
				<p class="status">{problem ? toCompleteLabel(problem.field.question) : doneLabel}</p>
				<a
					class="action"
					class:primary={i === open}
					href={addEntryPath(flow.kind, 'new_ingredients', i + 1, first)}
				>
					{Object.keys(answersOf(draft, p.id)).length ? editLabel : createLabel}
				</a>
			</li>
		{/each}
	</ol>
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
	.name,
	.status {
		margin: 0 0 0.5rem;
		overflow-wrap: anywhere;
	}
	.name {
		font-weight: 600;
	}
	.error {
		color: var(--color-accent);
		font-weight: 600;
	}
	.action {
		display: inline-block;
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		color: var(--color-accent);
		text-decoration: none;
	}
	.action.primary {
		background: var(--color-accent);
		color: var(--color-paper);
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
