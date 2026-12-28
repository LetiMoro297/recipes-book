<script lang="ts">
	import { page } from '$app/state';
	import FlowPage from '../../../../../lib/add-content/FlowPage.svelte';
	import { getEdit } from '../../../../../lib/add-content/wizard-state.svelte.ts';

	let { data, form } = $props();

	const wizard = getEdit();
</script>

<FlowPage {wizard} choices={data.choices} step={page.params.step!} errors={form?.errors} />
