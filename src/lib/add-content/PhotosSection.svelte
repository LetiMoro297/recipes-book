<script lang="ts">
	import {
		currentPhotoLabel,
		photoToRemoveNote,
		photosHeading,
		photosNote,
		preparingPhotoNote,
		removeChoiceLabel,
		removeLabel,
		restorePhotoLabel,
		unreadablePhotoError
	} from '../labels.ts';
	import { photoTypes } from './photos.ts';
	import type { PhotoSlot, PhotoStatus } from './photos.ts';

	let {
		slots,
		photos,
		status = {},
		onphoto,
		current,
		removed = false,
		onremoved
	}: {
		slots: PhotoSlot[];
		/** The chosen files, by entry name. */
		photos: Record<string, File>;
		status?: Record<string, PhotoStatus>;
		/** Keeps the file chosen for an entry, or removes it. */
		onphoto?: (entry: string, file?: File) => void;
		/** The address of the stored photo of the item, in an edit. */
		current?: string;
		/** Whether the stored photo is to be removed. */
		removed?: boolean;
		onremoved?: (removed: boolean) => void;
	} = $props();

	function pick(entry: string, input: HTMLInputElement) {
		const file = input.files?.[0];
		if (!file) return;
		onphoto?.(entry, file);
		// The kept file is the only source: emptied, the control also takes the same file again after "Togli".
		input.value = '';
	}
	function remove(entry: string) {
		onphoto?.(entry);
		// The button disappears: the focus goes to its control.
		document.getElementById(entry)?.focus();
	}
</script>

<section>
	<h2>{photosHeading}</h2>
	<p id="photos-note">{photosNote}</p>
	{#each slots as { entry, label } (entry)}
		{@const file = photos[entry]}
		{@const preparing = status[entry] === 'preparing'}
		{@const unreadable = status[entry] === 'unreadable'}
		<div class="photo">
			<label for={entry}>{label}</label>
			<!-- No `name`: the summary adds the kept files to the form when it is sent. -->
			<input
				type="file"
				id={entry}
				accept={photoTypes}
				aria-describedby={unreadable
					? `${entry}-error`
					: file || preparing
						? `${entry}-file`
						: 'photos-note'}
				aria-invalid={unreadable || undefined}
				onchange={(e) => pick(entry, e.currentTarget)}
			/>
			{#if unreadable}
				<p id={`${entry}-error`} class="error" role="alert">{unreadablePhotoError}</p>
			{/if}
			{#if file || preparing}
				<p class="file">
					{#if preparing}
						<span id={`${entry}-file`} role="status">{preparingPhotoNote}</span>
					{:else}
						<span id={`${entry}-file`}>{file.name}</span>
					{/if}
					<button type="button" aria-label={removeChoiceLabel(label)} onclick={() => remove(entry)}>
						{removeLabel}
					</button>
				</p>
			{:else if current && entry === 'photo'}
				<p class="file">
					<!-- Always present, so screen readers announce the note when it appears. -->
					<span role="status">{removed ? photoToRemoveNote : ''}</span>
					{#if !removed}<img src={current} alt={currentPhotoLabel} />{/if}
					<button
						type="button"
						aria-label={removed ? undefined : removeChoiceLabel(label)}
						onclick={() => onremoved?.(!removed)}
					>
						{removed ? restorePhotoLabel : removeLabel}
					</button>
				</p>
			{/if}
		</div>
	{/each}
</section>

<style>
	section {
		margin-top: 1.5rem;
	}
	.photo {
		padding: 0.5rem 0;
	}
	label {
		display: block;
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	/* The browser's own "no file chosen" is hidden: the kept file is named below the control. */
	input {
		max-width: 100%;
		margin-top: 0.25rem;
		font: inherit;
		color: transparent;
	}
	input::file-selector-button,
	button {
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		background: none;
		color: var(--color-accent);
		font: inherit;
		cursor: pointer;
	}
	.error {
		margin: 0.5rem 0 0;
		color: var(--color-accent);
	}
	.file {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin: 0.5rem 0 0;
	}
	.file img {
		width: 8rem;
		max-width: 50%;
		border-radius: 4px;
	}
	.file span {
		min-width: 0;
		overflow-wrap: anywhere;
	}
</style>
