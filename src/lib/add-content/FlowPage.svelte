<script lang="ts">
	import { goto } from '$app/navigation';
	import { pageTitle } from '../site.ts';
	import { itemPath } from '../urls.ts';
	import type { Choices } from './choices.ts';
	import { screenAfter, screenById, screenPath } from './flow.ts';
	import type { Draft } from './flow.ts';
	import { withNewEntries } from './new-entries.ts';
	import type { PageError } from './page-error.ts';
	import { screenComponents } from './screens.ts';
	import type { EditProps } from './screens.ts';
	import { EditState } from './wizard-state.svelte.ts';
	import type { WizardState } from './wizard-state.svelte.ts';
	import { flowLabel, progress, screenTitle } from './wizard.ts';

	/** The page of a screen of a flow, adding or editing. */
	let {
		wizard,
		choices,
		step,
		errors
	}: { wizard: WizardState; choices: Choices; step: string; errors?: PageError[] } = $props();

	const flow = $derived(wizard.flow);
	const all = $derived(withNewEntries(choices, wizard.draft));
	// The step can be missing from the flow (the hub of the new ingredients with none pending): the guard replaces it.
	const screen = $derived(screenById(flow, step));
	const edit = $derived(wizard instanceof EditState ? editProps(wizard) : undefined);

	function editProps(state: EditState): EditProps {
		return {
			version: state.version,
			changed: state.changed,
			restored: state.restored,
			photo: state.start.photo,
			photoRemoved: state.photoRemoved,
			onphotoremoved: (removed) => (state.photoRemoved = removed),
			oncancel: () => {
				state.discard();
				// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; the path comes from urls.ts
				goto(itemPath(state.kind, state.start.id));
			}
		};
	}

	function onleave(direction: 'next' | 'back', draft: Draft) {
		if (!screen) return;
		wizard.move(draft);
		const to = screenAfter(flow, screen, draft, all, direction);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; the path comes from urls.ts
		if (to) goto(screenPath(flow, to.id));
	}
</script>

<svelte:head>
	<title>{pageTitle(screen ? screenTitle(screen) : '')}</title>
</svelte:head>

<p class="kind">{flowLabel(flow)}</p>
{#if screen}
	{@const Screen = screenComponents[screen.type]}
	{#key screen.id}
		<Screen
			{screen}
			{flow}
			draft={wizard.draft}
			choices={all}
			progress={edit ? undefined : progress(flow, screen)}
			{onleave}
			onchange={(draft) => wizard.move(draft)}
			{errors}
			onsaved={() => wizard.discard()}
			photos={wizard.photosToSend(all)}
			photoStatus={wizard.photoStatus}
			onphoto={(entry, file) => wizard.setPhoto(entry, file)}
			{edit}
		/>
	{/key}
{/if}

<style>
	.kind {
		margin-bottom: -0.5rem;
		font-size: 0.9rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
</style>
