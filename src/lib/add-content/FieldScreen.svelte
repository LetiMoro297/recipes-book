<script lang="ts">
	import { tick, untrack } from 'svelte';
	import {
		chooseLabel,
		entryLabel,
		keepTitleLabel,
		newIngredientEntryLabel,
		newIngredientNote,
		nextLabel,
		otherChoiceLabel,
		previousLabel,
		progressLabel,
		skipLabel,
		useTitleLabel
	} from '../labels.ts';
	import { addPath } from '../urls.ts';
	import { choicesOf } from './choices.ts';
	import ChoicesInput from './ChoicesInput.svelte';
	import { newIngredientsId } from './flow.ts';
	import type { FieldScreen } from './flow.ts';
	import { entriesOf, pendingOf, resolveIngredient } from './lists.ts';
	import NewEntryScreen from './NewEntryScreen.svelte';
	import {
		addEntries,
		isEntrySource,
		otherValue,
		withNewEntries,
		withPicked
	} from './new-entries.ts';
	import type { NewEntry } from './new-entries.ts';
	import type { ScreenProps } from './screens.ts';
	import { titleCase } from './title-case.ts';
	import { commit, heldIngredient, inputOf, readInput, submit } from './wizard.ts';
	import type { Input } from './wizard.ts';

	let {
		screen: anyScreen,
		draft,
		choices,
		progress,
		onleave,
		flow,
		...initial
	}: ScreenProps & {
		/** The text shown instead of the draft's answer (tests). */
		input?: Input;
		/** Whether the error shows from the start (tests). */
		touched?: boolean;
	} = $props();

	// The page creates a new screen for each step, so these are fixed for its life.
	const screen = untrack(() => anyScreen as FieldScreen);
	const { field, entry } = screen;
	/** The name of the new ingredient an entry screen describes: the hub's order, as the draft has it. */
	const createdName = $derived(
		entry?.list === newIngredientsId
			? (pendingOf(draft, choices)[entry.number - 1]?.name ?? '')
			: ''
	);
	/** The list of the field, when entries can be added to it. */
	const source = isEntrySource(field.source) ? field.source : undefined;
	/** The entries added here, in the draft only once the screen is left. */
	let added = $state<Record<string, NewEntry>>({});
	/** Whether the screens of a new entry are shown instead of the question. */
	let adding = $state(false);
	const current = $derived(source ? addEntries(draft, source, added) : draft);
	const all = $derived(withNewEntries(choices, current));
	const options = $derived(choicesOf(field, all));
	/** The suggestions of a typed entry field: the database's ingredients, or the groups of the list. */
	const suggestions = untrack(() =>
		!entry
			? undefined
			: field.key === 'ingredient'
				? choices.ingredients.map((c) => c.name)
				: field.key === 'group' && entry.list !== newIngredientsId
					? [
							...new Set(
								entriesOf(draft, entry.list)
									.map((e) => e.group)
									.filter((g): g is string => typeof g === 'string')
							)
						]
					: undefined
	);
	let input = $state(untrack(() => initial.input ?? inputOf(screen, draft, choices)));
	let touched = $state(untrack(() => initial.touched ?? false));
	let control = $state<HTMLElement>();
	/** The two titles to choose from, after "Avanti" on a title with a lower case suggestion. */
	let casing = $state<{ kept: string; suggested: string }>();
	let useButton = $state<HTMLButtonElement>();

	const error = $derived(touched ? readInput(screen, input, all, draft).error : undefined);
	const blank = $derived(typeof input === 'string' ? !input.trim() : !input.length);
	const describedby = $derived(error ? 'hint answer-error' : 'hint');
	const first = $derived(progress?.index === 1);
	/** The name of a new ingredient being typed, for the live note. */
	const newName = $derived(
		entry && field.key === 'ingredient' && typeof input === 'string'
			? resolveIngredient(input, choices, heldIngredient(screen, draft)).name
			: undefined
	);

	async function next(e: SubmitEvent) {
		e.preventDefault();
		touched = true;
		const result = submit(screen, current, input, all, 'next');
		if (result.error) return control?.focus();
		if (field.key === 'title') {
			const { kept, suggested } = titleCase(result.draft.title as string);
			if (suggested) {
				casing = { kept, suggested };
				await tick();
				useButton?.focus();
				return;
			}
		}
		onleave('next', result.draft);
	}
	const choose = (title: string) => onleave('next', commit(draft, field, title));
	const back = () => onleave('back', submit(screen, current, input, all, 'back').draft);
	const touch = () => (touched = true);

	async function closeNewEntry() {
		adding = false;
		await tick();
		document.getElementById('answer')?.focus();
	}
	function chooseNewEntry(id: string, entry?: NewEntry) {
		if (entry) added = { ...added, [id]: entry };
		input = Array.isArray(input) ? withPicked(input, id) : id;
		touch();
		closeNewEntry();
	}
</script>

{#if adding}
	<NewEntryScreen
		source={source!}
		{flow}
		choices={all}
		ondone={chooseNewEntry}
		oncancel={closeNewEntry}
	/>
{:else}
	<form onsubmit={next} novalidate>
		{#if entry}
			<p class="entry">
				{entry.list === newIngredientsId
					? newIngredientEntryLabel(createdName)
					: entryLabel(entry.list, entry.number)}
			</p>
		{/if}
		<h1 id="question">{field.question}</h1>
		<p id="hint" class="hint">{field.hint}</p>

		{#if suggestions}
			<input
				id="answer"
				type="text"
				list="suggestions"
				autocomplete="off"
				bind:this={control}
				bind:value={input}
				aria-labelledby="question"
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={describedby}
				oninput={touch}
			/>
			<datalist id="suggestions">
				{#each suggestions as s (s)}<option value={s}></option>{/each}
			</datalist>
			{#if field.key === 'ingredient'}
				<!-- Always present, so screen readers announce the note when it appears. -->
				<p class="note" role="status">{newName ? newIngredientNote(newName) : ''}</p>
			{/if}
		{:else if field.kind === 'choices'}
			<ChoicesInput
				bind:value={() => input as string[], (v) => (input = v)}
				{options}
				id="answer"
				invalid={!!error}
				{describedby}
				onchange={touch}
				exclusive={field.exclusive}
				onother={source && (() => (adding = true))}
			/>
		{:else if field.kind === 'choice'}
			<select
				id="answer"
				bind:this={control}
				bind:value={
					() => input,
					(v) => {
						// "Altro…" is not an answer: only a real one touches the question.
						if (v === otherValue) return void (adding = true);
						input = v;
						touch();
					}
				}
				aria-labelledby="question"
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={describedby}
			>
				{#if !field.required}<option value="">{chooseLabel}</option>{/if}
				{#each options as o (o.value)}
					<option value={String(o.value)}>{o.label}</option>
				{/each}
				{#if source}<option value={otherValue}>{otherChoiceLabel}</option>{/if}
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
						: field.address
							? 'url'
							: undefined}
				bind:this={control}
				bind:value={input}
				aria-labelledby="question"
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={describedby}
				oninput={() => {
					casing = undefined;
					touch();
				}}
			/>
		{/if}
		{#if error}<p id="answer-error" class="error" role="alert">{error}</p>{/if}
		{#if casing}
			{@const { kept, suggested } = casing}
			<div class="casing">
				<button type="button" bind:this={useButton} onclick={() => choose(suggested)}>
					{useTitleLabel(suggested)}
				</button>
				<button type="button" onclick={() => choose(kept)}>{keepTitleLabel(kept)}</button>
			</div>
		{/if}

		{#if progress}
			<p class="progress">
				{progressLabel(progress.index, progress.total)}
				<progress value={progress.index} max={progress.total}></progress>
			</p>
		{/if}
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
{/if}

<style>
	.entry {
		margin-bottom: -0.5rem;
		font-weight: 600;
	}
	.hint {
		margin-top: -0.5rem;
	}
	input,
	textarea,
	select {
		width: 100%;
		padding: 0.6rem 0.5rem;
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
	.casing {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		margin-top: 1rem;
	}
	.buttons > *,
	.casing > * {
		padding: 0.6rem 1.25rem;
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
