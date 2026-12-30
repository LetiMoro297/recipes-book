<!-- "Elimina" at the end of a page, with its confirmation: a popover, so it works without JavaScript. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cancelLabel, deleteLabel, deleteQuestion } from './labels.ts';

	let {
		id,
		name,
		label = deleteLabel,
		message,
		confirmLabel,
		onsubmit,
		children
	}: {
		/** The id of the popover. */
		id: string;
		name: string;
		/** What the button that opens the confirmation says. */
		label?: string;
		/** What the person is told before confirming. */
		message: string;
		confirmLabel: string;
		onsubmit?: () => void;
		/** More of the form, before its buttons. */
		children?: Snippet;
	} = $props();

	// SvelteKit's focus reset after a navigation picks any [autofocus], hidden too: with JavaScript the button of
	// the deletion has it only while the confirmation is open.
	let keepButton: HTMLButtonElement | undefined = $state();
	$effect(() => {
		if (keepButton) keepButton.autofocus = false;
	});
</script>

<div class="delete">
	<button type="button" popovertarget={id}>{label}</button>
</div>
<div
	{id}
	class="confirm"
	popover
	role="dialog"
	aria-labelledby="{id}-title"
	aria-describedby="{id}-message"
	onbeforetoggle={(e) => (keepButton!.autofocus = e.newState === 'open')}
>
	<h2 id="{id}-title">{deleteQuestion(name)}</h2>
	<p id="{id}-message">{message}</p>
	<form method="POST" action="?/delete" {onsubmit}>
		{#if children}<div class="fields">{@render children()}</div>{/if}
		<button type="submit">{confirmLabel}</button>
		<!-- Focused when the popover opens, so that Enter does not delete. -->
		<!-- svelte-ignore a11y_autofocus -->
		<button
			bind:this={keepButton}
			type="button"
			popovertarget={id}
			popovertargetaction="hide"
			autofocus
		>
			{cancelLabel}
		</button>
	</form>
</div>

<style>
	.delete {
		display: flex;
		justify-content: flex-end;
		margin-top: 3rem;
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
	.confirm {
		width: min(26rem, 90vw);
		margin: auto;
		padding: 1.25rem;
		border: 1px solid var(--color-line);
		border-radius: 4px;
		background: var(--color-paper);
		color: var(--color-ink);
	}
	.confirm::backdrop {
		background: var(--color-ink);
		opacity: 0.25;
	}
	h2 {
		margin: 0;
		padding: 0;
		border: 0;
		font-size: 1.25rem;
		overflow-wrap: anywhere;
	}
	form {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.fields {
		width: 100%;
	}
</style>
