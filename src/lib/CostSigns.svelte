<script lang="ts">
	import type { Cost } from './content-codes.ts';
	import { costLevel } from './ingredient-view.ts';
	import { costLabels } from './labels.ts';

	let { cost }: { cost: Cost } = $props();
</script>

<p class="cost">
	<span aria-hidden="true">
		{#each [1, 2, 3] as n (n)}<span class:on={n <= costLevel(cost)}>€</span>{/each}
	</span>
	<span class="sr-only">{costLabels[cost]}</span>
</p>

<style>
	.cost {
		margin: 0.5rem 0;
		font-size: 1.25rem;
	}
	.cost span span {
		opacity: 0.3;
	}
	.cost span span.on {
		opacity: 1;
		font-weight: 700;
	}
</style>
