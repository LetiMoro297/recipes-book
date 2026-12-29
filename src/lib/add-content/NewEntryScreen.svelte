<script lang="ts">
	import { newEntryHint, newEntryQuestions, pluralHint, pluralQuestion } from '../labels.ts';
	import type { Choices } from './choices.ts';
	import FieldScreen from './FieldScreen.svelte';
	import type { Field } from './fields.ts';
	import type { Draft, Flow } from './flow.ts';
	import { confirmName, unitEntry } from './new-entries.ts';
	import type { EntrySource, NewEntry } from './new-entries.ts';

	/** The text screens of a new entry: its name, then for a unit its plural. */
	let {
		source,
		flow,
		choices,
		ondone,
		oncancel
	}: {
		source: EntrySource;
		flow: Flow;
		/** The options, the draft's new entries included. */
		choices: Choices;
		/** The entry chosen; `entry` only when it is a new one. */
		ondone: (id: string, entry?: NewEntry) => void;
		oncancel: () => void;
	} = $props();

	/** The new entry named so far, and whether its plural is asked. */
	let named = $state<{ id: string; name: string }>();
	let askPlural = $state(false);

	const field = $derived<Field>(
		askPlural
			? {
					key: 'plural',
					kind: 'text',
					required: false,
					question: pluralQuestion(named!.name),
					hint: pluralHint
				}
			: {
					key: 'name',
					kind: 'text',
					required: true,
					question: newEntryQuestions[source],
					hint: newEntryHint,
					entryName: true
				}
	);

	function leave(direction: 'next' | 'back', answers: Draft) {
		if (askPlural) {
			if (direction === 'back') return void (askPlural = false);
			return ondone(named!.id, unitEntry(named!.name, String(answers.plural ?? '')));
		}
		if (direction === 'back') return oncancel();
		const chosen = confirmName(source, String(answers.name), choices);
		if (!chosen) return;
		if (!chosen.askPlural) return ondone(chosen.id, chosen.entry);
		named = { id: chosen.id, name: chosen.entry!.name };
		askPlural = true;
	}
</script>

{#key askPlural}
	<div {@attach (node) => node.querySelector('input')?.focus()}>
		<FieldScreen
			screen={{ type: 'field', id: field.key, field }}
			{flow}
			draft={named && !askPlural ? { name: named.name } : {}}
			{choices}
			onleave={leave}
		/>
	</div>
{/key}
