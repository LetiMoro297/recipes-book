<script lang="ts">
	import EditFlow from '../../../../lib/add-content/EditFlow.svelte';

	let { data, children } = $props();
</script>

<!-- Another item is another edit, with its own state; a recipe and an ingredient can share an id. -->
{#key `${data.kind}/${data.item.id}`}
	<EditFlow kind={data.kind} item={data.item} choices={data.choices}>
		{@render children()}
	</EditFlow>
{/key}
