<script lang="ts">
	import { addChoiceLabel, chooseLabel, otherChoiceLabel, removeChoiceLabel } from '../labels.ts';
	import { otherValue } from './new-entries.ts';
	import { addPick, type Option } from './fields.ts';

	let {
		value = $bindable(),
		options,
		id,
		invalid,
		describedby,
		onchange,
		exclusive,
		onother
	}: {
		/** The chosen values, in the order picked. */
		value: string[];
		options: Option[];
		id: string;
		invalid: boolean;
		describedby: string;
		onchange: () => void;
		/** The value that is never picked together with another. */
		exclusive?: string;
		/** Offers "Altro…" after the options, which calls this. */
		onother?: () => void;
	} = $props();

	const label = (v: string) => options.find((o) => String(o.value) === v)?.label ?? v;
	const rest = $derived(options.filter((o) => !value.includes(String(o.value))));

	function pick(e: Event & { currentTarget: HTMLSelectElement }) {
		const picked = e.currentTarget.value;
		e.currentTarget.value = '';
		if (picked === otherValue) return onother?.();
		if (picked) value = addPick(value, picked, exclusive);
		onchange();
	}
	function remove(v: string) {
		value = value.filter((x) => x !== v);
		onchange();
	}
</script>

{#if value.length}
	<ol>
		{#each value as v (v)}
			<li>
				{label(v)}
				<button type="button" aria-label={removeChoiceLabel(label(v))} onclick={() => remove(v)}>
					<span aria-hidden="true">✕</span>
				</button>
			</li>
		{/each}
	</ol>
{/if}
<select
	{id}
	aria-label={addChoiceLabel}
	aria-invalid={invalid ? 'true' : undefined}
	aria-describedby={describedby}
	onchange={pick}
>
	<option value="">{chooseLabel}</option>
	{#each rest as o (o.value)}
		<option value={String(o.value)}>{o.label}</option>
	{/each}
	{#if onother}<option value={otherValue}>{otherChoiceLabel}</option>{/if}
</select>

<style>
	ol {
		padding-left: 1.5rem;
	}
	li button {
		margin-left: 0.5rem;
		min-width: 2.75rem;
		padding: 0.6rem;
		border: none;
		background: none;
		color: var(--color-accent);
		cursor: pointer;
	}
</style>
