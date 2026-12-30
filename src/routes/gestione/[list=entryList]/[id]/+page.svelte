<script lang="ts">
	import ConfirmDelete from '../../../../lib/ConfirmDelete.svelte';
	import {
		chooseLabel,
		chooseReplacementLabel,
		confirmDeleteEntryLabel,
		confirmReplaceEntryLabel,
		irreversibleLabel,
		listTitles,
		mergeOrDeleteLabel,
		nameLabel,
		onlyEntryNote,
		pluralHint,
		pluralLabel,
		replacementLabel,
		sameQuantitiesNote,
		saveEntryLabel,
		usesLabel
	} from '../../../../lib/labels.ts';
	import { pageTitle } from '../../../../lib/site.ts';

	let { data, form } = $props();
	const entry = $derived(data.entry);
	const uses = $derived(usesLabel(data.source, entry.uses, entry.deletedUses));
</script>

<svelte:head>
	<title>{pageTitle(entry.name)}</title>
</svelte:head>

<h1>{entry.name}</h1>
<p>{listTitles[data.source]} · {uses}</p>

<form method="post" action="?/rename">
	<label for="name">{nameLabel}</label>
	<input
		id="name"
		name="name"
		value={form?.name ?? entry.name}
		required
		autocomplete="off"
		aria-invalid={form?.renameError ? 'true' : undefined}
		aria-describedby={form?.renameError ? 'rename-error' : undefined}
	/>
	{#if data.source === 'units'}
		<label for="plural">{pluralLabel}</label>
		<input
			id="plural"
			name="plural"
			value={form?.plural ?? entry.plural ?? ''}
			autocomplete="off"
			aria-describedby={form?.renameError ? 'rename-error plural-hint' : 'plural-hint'}
		/>
		<p id="plural-hint">{pluralHint}</p>
	{/if}
	{#if form?.renameError}
		<p id="rename-error" class="error" role="alert">{form.renameError}</p>
	{/if}
	<button class="main">{saveEntryLabel}</button>
</form>

{#if entry.uses && !data.others.length}
	<p class="only">{onlyEntryNote}</p>
{:else}
	{#if form?.deleteError}<p class="error" role="alert">{form.deleteError}</p>{/if}
	{#if entry.uses}
		<ConfirmDelete
			id="delete-entry"
			name={entry.name}
			label={mergeOrDeleteLabel}
			message={chooseReplacementLabel(uses)}
			confirmLabel={confirmReplaceEntryLabel}
		>
			<label for="replacement">{replacementLabel}</label>
			<select id="replacement" name="replacement" required>
				<option value="">{chooseLabel}</option>
				{#each data.others as { id, name } (id)}
					<option value={id}>{name}</option>
				{/each}
			</select>
			{#if data.source === 'units'}<p>{sameQuantitiesNote}</p>{/if}
			<p>{irreversibleLabel}</p>
		</ConfirmDelete>
	{:else}
		<ConfirmDelete
			id="delete-entry"
			name={entry.name}
			message={irreversibleLabel}
			confirmLabel={confirmDeleteEntryLabel}
		/>
	{/if}
{/if}

<style>
	h1 {
		overflow-wrap: anywhere;
	}
	label {
		font-weight: 600;
	}
	input,
	select {
		width: 100%;
		margin: 0.25rem 0 0.75rem;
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
	#plural-hint {
		margin-top: 0;
	}
	.error {
		margin-top: 0;
		color: var(--color-accent);
		font-weight: 600;
		overflow-wrap: anywhere;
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
	.main {
		background: var(--color-accent);
		color: var(--color-paper);
	}
	.only {
		margin-top: 3rem;
	}
</style>
