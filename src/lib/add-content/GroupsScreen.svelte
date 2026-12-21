<script lang="ts">
	import { untrack } from 'svelte';
	import {
		groupsHints,
		groupsQuestions,
		nextLabel,
		noLabel,
		previousLabel,
		progressLabel,
		yesLabel
	} from '../labels.ts';
	import type { Screen } from './flow.ts';
	import type { ScreenProps } from './screens.ts';
	import { submitGroups } from './wizard.ts';

	let {
		screen,
		draft,
		progress,
		onleave,
		...initial
	}: ScreenProps & {
		/** Whether the error shows from the start (tests). */
		touched?: boolean;
	} = $props();

	// The page creates a new screen for each step, so these are fixed for its life.
	const { id, list } = untrack(() => screen as Extract<Screen, { type: 'groups' }>);
	const stored = untrack(() => draft[id]);
	let answer = $state<'yes' | 'no' | undefined>(
		stored === true ? 'yes' : stored === false ? 'no' : undefined
	);
	let touched = $state(untrack(() => initial.touched ?? false));
	const error = $derived(touched ? submitGroups(list, draft, answer, 'next').error : undefined);

	function next(e: SubmitEvent) {
		e.preventDefault();
		touched = true;
		const result = submitGroups(list, draft, answer, 'next');
		if (!result.error) onleave('next', result.draft);
	}
	const back = () => onleave('back', submitGroups(list, draft, answer, 'back').draft);
</script>

<form onsubmit={next} novalidate>
	<h1 id="question">{groupsQuestions[list]}</h1>
	<p id="hint" class="hint">{groupsHints[list]}</p>
	<div
		class="answers"
		role="radiogroup"
		aria-labelledby="question"
		aria-describedby={error ? 'hint answer-error' : 'hint'}
		aria-invalid={error ? 'true' : undefined}
	>
		<label><input type="radio" name="answer" value="yes" bind:group={answer} />{yesLabel}</label>
		<label><input type="radio" name="answer" value="no" bind:group={answer} />{noLabel}</label>
	</div>
	{#if error}<p id="answer-error" class="error" role="alert">{error}</p>{/if}

	{#if progress}
		<p class="progress">
			{progressLabel(progress.index, progress.total)}
			<progress value={progress.index} max={progress.total}></progress>
		</p>
	{/if}
	<div class="buttons">
		<button type="button" onclick={back}>{previousLabel}</button>
		<button type="submit">{nextLabel}</button>
	</div>
</form>

<style>
	.hint {
		margin-top: -0.5rem;
	}
	.answers {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-line);
		border-radius: 4px;
		background: white;
		cursor: pointer;
	}
	[aria-invalid='true'] label {
		border-color: var(--color-accent);
	}
	input {
		accent-color: var(--color-accent);
	}
	.error {
		color: var(--color-accent);
		font-weight: 600;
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
