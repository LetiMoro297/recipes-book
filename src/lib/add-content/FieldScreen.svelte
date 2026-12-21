<script lang="ts">
	import { untrack } from 'svelte';
	import {
		chooseLabel,
		nextLabel,
		noOptionsLabel,
		previousLabel,
		progressLabel,
		skipLabel
	} from '../labels.ts';
	import { addPath } from '../urls.ts';
	import { choicesOf } from './choices.ts';
	import ChoicesInput from './ChoicesInput.svelte';
	import type { Screen } from './flow.ts';
	import type { ScreenProps } from './screens.ts';
	import { readAnswer, submit, toInput } from './wizard.ts';
	import type { Input } from './wizard.ts';

	let {
		screen,
		draft,
		choices,
		progress,
		onleave,
		...initial
	}: ScreenProps & {
		/** The text shown instead of the draft's answer (tests). */
		input?: Input;
		/** Whether the error shows from the start (tests). */
		touched?: boolean;
	} = $props();

	// The page creates a new screen for each step, so these are fixed for its life.
	const field = untrack(() => (screen as Extract<Screen, { type: 'field' }>).field);
	const options = untrack(() => choicesOf(field, choices));
	let input = $state(untrack(() => initial.input ?? toInput(field, draft[field.key])));
	let touched = $state(untrack(() => initial.touched ?? false));
	let control = $state<HTMLElement>();

	const error = $derived(touched ? readAnswer(field, input, options).error : undefined);
	const blank = $derived(typeof input === 'string' ? !input.trim() : !input.length);
	const describedby = $derived(error ? 'hint answer-error' : 'hint');
	const first = $derived(progress.index === 1);
	const choosable = field.kind !== 'choice' && field.kind !== 'choices' ? true : options.length > 0;

	function next(e: SubmitEvent) {
		e.preventDefault();
		touched = true;
		const result = submit(
			screen as Extract<Screen, { type: 'field' }>,
			draft,
			input,
			choices,
			'next'
		);
		if (result.error) control?.focus();
		else onleave('next', result.draft);
	}
	const back = () =>
		onleave(
			'back',
			submit(screen as Extract<Screen, { type: 'field' }>, draft, input, choices, 'back').draft
		);
	const touch = () => (touched = true);
</script>

<form onsubmit={next} novalidate>
	<h1 id="question">{field.question}</h1>
	<p id="hint" class="hint">{field.hint}</p>

	{#if !choosable}
		<p>{noOptionsLabel}</p>
	{:else if field.kind === 'choices'}
		<ChoicesInput
			bind:value={() => input as string[], (v) => (input = v)}
			{options}
			id="answer"
			invalid={!!error}
			{describedby}
			onchange={touch}
		/>
	{:else if field.kind === 'choice'}
		<select
			id="answer"
			bind:this={control}
			bind:value={input}
			aria-labelledby="question"
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={describedby}
			onchange={touch}
		>
			{#if !field.required}<option value="">{chooseLabel}</option>{/if}
			{#each options as o (o.value)}
				<option value={String(o.value)}>{o.label}</option>
			{/each}
		</select>
	{:else if field.kind === 'longtext'}
		<textarea
			id="answer"
			rows="5"
			bind:this={control}
			bind:value={input}
			aria-labelledby="question"
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={describedby}
			oninput={touch}></textarea>
	{:else}
		<input
			id="answer"
			type="text"
			inputmode={field.kind === 'integer'
				? 'numeric'
				: field.kind === 'number'
					? 'decimal'
					: undefined}
			bind:this={control}
			bind:value={input}
			aria-labelledby="question"
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={describedby}
			oninput={touch}
		/>
	{/if}
	{#if error}<p id="answer-error" class="error" role="alert">{error}</p>{/if}

	<p class="progress">
		{progressLabel(progress.index, progress.total)}
		<progress value={progress.index} max={progress.total}></progress>
	</p>
	<div class="buttons">
		{#if first}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
			<a class="button" href={addPath} onclick={back}>{previousLabel}</a>
		{:else}
			<button type="button" onclick={back}>{previousLabel}</button>
		{/if}
		<button type="submit">{!field.required && blank ? skipLabel : nextLabel}</button>
	</div>
</form>

<style>
	.hint {
		margin-top: -0.5rem;
	}
	input,
	textarea,
	select {
		width: 100%;
		min-height: 2.75rem;
		padding: 0.5rem;
		border: 1px solid var(--color-line);
		border-radius: 4px;
		background: white;
		color: var(--color-ink);
		font: inherit;
	}
	[aria-invalid='true'] {
		border-color: var(--color-accent);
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
	.buttons > * {
		min-height: 2.75rem;
		padding: 0.5rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		font: inherit;
		cursor: pointer;
	}
	.button,
	button[type='button'] {
		background: none;
		color: var(--color-accent);
		text-decoration: none;
	}
	button[type='submit'] {
		background: var(--color-accent);
		color: var(--color-paper);
	}
</style>
