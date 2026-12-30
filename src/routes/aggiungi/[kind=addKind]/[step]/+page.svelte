<script lang="ts">
	import { page } from '$app/state';
	import FlowPage from '../../../../lib/add-content/FlowPage.svelte';
	import { getWizard } from '../../../../lib/add-content/wizard-state.svelte.ts';
	import { addKindOf } from '../../../../lib/urls.ts';

	let { data, form } = $props();

	// The route matcher and the load let only a known kind and step reach this page.
	const wizard = $derived(getWizard(addKindOf(page.params.kind!)!));
</script>

<FlowPage {wizard} choices={data.choices} step={page.params.step!} errors={form?.errors} />
