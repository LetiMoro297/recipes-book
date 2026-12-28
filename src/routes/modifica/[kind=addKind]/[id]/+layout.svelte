<script lang="ts">
	import EditFlow from '../../../../lib/add-content/EditFlow.svelte';

	let { data, children } = $props();
</script>

<!-- Another recipe is another edit, with its own state. -->
{#key data.item.id}
	<EditFlow item={data.item} choices={data.choices}>
		{@render children()}
	</EditFlow>
{/key}
