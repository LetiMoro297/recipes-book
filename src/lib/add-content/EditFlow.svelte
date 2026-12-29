<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { noScriptNote } from '../labels.ts';
	import type { Choices } from './choices.ts';
	import type { FlowKind } from './flow.ts';
	import { EditState, browserStorage, setEdit } from './wizard-state.svelte.ts';
	import type { StoredItem } from './wizard-state.svelte.ts';

	/** Holds the edit of one item while its screens change. */
	let {
		kind,
		item,
		choices,
		children
	}: { kind: FlowKind; item: StoredItem; choices: Choices; children: Snippet } = $props();

	const edit = untrack(() => new EditState(kind, item, browserStorage()));
	setEdit(edit);
	/** The unsaved changes are restored: the screens are created again to show them. */
	let ready = $state(false);

	onMount(() => {
		edit.restore();
		ready = true;
	});

	// An address the draft does not have is replaced.
	$effect(() => {
		const { step, entry, field } = page.params;
		if (!ready || !step) return;
		const target = edit.redirectTarget(
			step,
			choices,
			entry && field ? { number: entry, field } : undefined
		);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; the path comes from urls.ts
		if (target) goto(target, { replaceState: true });
	});
</script>

<noscript><p class="noscript">{noScriptNote}</p></noscript>
{#key ready}
	{@render children()}
{/key}

<style>
	.noscript {
		border: 1px solid var(--color-accent);
		padding: 0.5rem 1rem;
	}
</style>
