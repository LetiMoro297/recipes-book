<script lang="ts">
	import { goto } from '$app/navigation';
	import { entryLabel } from '../labels.ts';
	import { pageTitle } from '../site.ts';
	import type { Choices } from './choices.ts';
	import { entryPath, entryScreen, entryStep, screenPath } from './flow.ts';
	import type { Draft, EntryList, EntryScreen } from './flow.ts';
	import { withNewEntries } from './new-entries.ts';
	import { screenComponents } from './screens.ts';
	import type { WizardState } from './wizard-state.svelte.ts';
	import { flowLabel } from './wizard.ts';

	/** The page of a field of an entry, adding or editing. */
	let {
		wizard,
		choices,
		list,
		number,
		field
	}: {
		wizard: WizardState;
		choices: Choices;
		list: EntryList;
		number: number;
		field: string;
	} = $props();

	const flow = $derived(wizard.flow);
	// The load lets only a list of the recipe and a field of its entries reach this page.
	const screen = $derived(entryScreen(list, number, field, wizard.draft)!);
	const Screen = screenComponents.field;
	const all = $derived(withNewEntries(choices, wizard.draft));

	function onleave(direction: 'next' | 'back', draft: Draft) {
		wizard.move(draft);
		const to = entryStep(flow, screen, draft, direction);
		const path =
			to.type === 'field'
				? entryPath(flow, list, number, (to as EntryScreen).field.key)
				: screenPath(flow, to.id);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; the path comes from urls.ts
		goto(path);
	}
</script>

<svelte:head>
	<title>{pageTitle(screen.field.question)}</title>
</svelte:head>

<p class="kind">{flowLabel(flow)} · {entryLabel(list, number)}</p>
{#key screen.id}
	<Screen {screen} {flow} draft={wizard.draft} choices={all} {onleave} />
{/key}

<style>
	.kind {
		margin-bottom: -0.5rem;
		font-size: 0.9rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
</style>
