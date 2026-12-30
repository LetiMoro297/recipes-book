<script lang="ts">
	import { page } from '$app/state';
	import EntryPage from '../../../../../../../lib/add-content/EntryPage.svelte';
	import type { EntryList } from '../../../../../../../lib/add-content/flow.ts';
	import { getEdit } from '../../../../../../../lib/add-content/wizard-state.svelte.ts';

	let { data } = $props();

	const wizard = getEdit();
</script>

<EntryPage
	{wizard}
	choices={data.choices}
	list={page.params.step as EntryList}
	number={Number(page.params.entry)}
	field={page.params.field!}
/>
