<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import {
		cancelEditQuestion,
		cancelLabel,
		confirmCancelEditLabel,
		continueEditLabel,
		editLabel,
		fixLabel,
		newMark,
		previousLabel,
		restoredEditNote,
		saveEditLabel,
		saveFailedLabel,
		saveIngredientLabel,
		saveRecipeLabel,
		skippedAnswer,
		summaryTitle,
		uploadFailedError
	} from '../labels.ts';
	import MissingMark from '../MissingMark.svelte';
	import { entryPath, entryScreen, isEntryList, screenById, screenPath } from './flow.ts';
	import { pendingOf } from './lists.ts';
	import type { PageError } from './page-error.ts';
	import type { ScreenProps } from './screens.ts';
	import { photoSlots, photosCountError } from './photos.ts';
	import PhotosSection from './PhotosSection.svelte';
	import { summaryRows } from './wizard.ts';

	let {
		flow,
		draft,
		choices,
		onleave,
		errors = [],
		onsaved,
		photos = {},
		photoStatus = {},
		onphoto,
		edit,
		...initial
	}: ScreenProps & {
		/** Whether the cancellation waits for a confirmation (tests). */
		confirming?: boolean;
	} = $props();

	const rows = $derived(summaryRows(flow, draft, choices));
	const pending = $derived(flow.kind === 'recipe' ? pendingOf(draft, choices) : []);
	const slots = $derived(photoSlots(flow.kind, pending));
	const preparing = $derived(slots.some(({ entry }) => photoStatus[entry] === 'preparing'));
	/** The error of a save that was not sent, or that got no answer: it replaces the errors of the save before. */
	let sendError = $state<string>();
	const shownErrors = $derived(sendError ? [{ message: sendError }] : errors);

	const changed = $derived(
		!!edit && (edit.changed || edit.photoRemoved || preparing || Object.keys(photos).length > 0)
	);
	let confirming = $state(untrack(() => initial.confirming ?? false));
	let cancelButton = $state<HTMLButtonElement>();
	let continueButton = $state<HTMLButtonElement>();

	/** Leaves the edit, or first asks when there is something to lose. The focus follows the buttons. */
	async function cancelEdit() {
		if (!changed) return edit?.oncancel?.();
		confirming = true;
		await tick();
		continueButton?.focus();
	}
	async function continueEdit() {
		confirming = false;
		await tick();
		cancelButton?.focus();
	}

	/** The screen that fixes an error: its entry's own screen when it names one, else the screen of its field. */
	function fixPath(e: PageError) {
		if (!e.field) return;
		if (
			e.entry &&
			isEntryList(e.field) &&
			entryScreen(e.field, e.entry.number, e.entry.field, draft)
		)
			return entryPath(flow, e.field, e.entry.number, e.entry.field);
		if (screenById(flow, e.field)) return screenPath(flow, e.field);
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- no base path; the paths come from urls.ts -->
<h1>{summaryTitle}</h1>
{#if edit?.restored}<p role="status">{restoredEditNote}</p>{/if}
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
										{#if e.missing}<MissingMark />{/if}
										{#if e.isNew}<span class="mark">{newMark}</span>{/if}
									</span>
								</li>
							{/each}
						</ol>
					{:else}
						<span class="answer">{skippedAnswer}</span>
					{/if}
				{:else}
					<span class="answer">{row.text}</span>
				{/if}
				<a href={screenPath(flow, row.screen.id)}>{editLabel}</a>
			</dd>
		</div>
	{/each}
</dl>

<PhotosSection
	{slots}
	{photos}
	status={photoStatus}
	{onphoto}
	current={edit?.photo}
	removed={edit?.photoRemoved}
	onremoved={edit?.onphotoremoved}
/>

{#if shownErrors.length}
	<div class="errors" role="alert">
		<p>{saveFailedLabel(flow.kind)}</p>
		<ul>
			{#each shownErrors as e, i (i)}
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
	enctype="multipart/form-data"
	use:enhance={({ formData, cancel }) => {
		sendError = photosCountError(Object.keys(photos).length);
		if (sendError) {
			cancel();
			return;
		}
		for (const [entry, file] of Object.entries(photos)) formData.append(entry, file);
		return async ({ result, update }) => {
			// No valid answer, e.g. the connection was cut: the default error page would drop the summary.
			if (result.type === 'error') {
				sendError = uploadFailedError;
				return;
			}
			if (result.type === 'redirect') onsaved?.();
			await update();
		};
	}}
>
	<input type="hidden" name="draft" value={JSON.stringify(draft)} />
	{#if edit}
		<input type="hidden" name="version" value={edit.version} />
		{#if edit.photoRemoved}<input type="hidden" name="photo_removed" value="1" />{/if}
	{/if}
	{#if confirming}
		<p id="cancel-question">{cancelEditQuestion}</p>
		<div class="buttons" role="group" aria-labelledby="cancel-question">
			<button type="button" onclick={() => edit?.oncancel?.()}>{confirmCancelEditLabel}</button>
			<button type="button" bind:this={continueButton} onclick={continueEdit}>
				{continueEditLabel}
			</button>
		</div>
	{:else}
		<div class="buttons">
			{#if edit}
				<button type="button" bind:this={cancelButton} onclick={cancelEdit}>{cancelLabel}</button>
			{:else}
				<button type="button" onclick={() => onleave('back', draft)}>{previousLabel}</button>
			{/if}
			<button type="submit" disabled={preparing}>
				{edit ? saveEditLabel : flow.kind === 'recipe' ? saveRecipeLabel : saveIngredientLabel}
			</button>
		</div>
	{/if}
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
	button:disabled {
		opacity: 0.5;
		cursor: default;
	}
</style>
