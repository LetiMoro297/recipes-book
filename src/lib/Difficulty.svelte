<script lang="ts">
	let { level }: { level: number } = $props();
</script>

<p class="difficulty">
	<span aria-hidden="true">
		{#each [1, 2, 3, 4, 5] as n (n)}
			<svg viewBox="0 0 24 24" class:on={n <= level}>
				<path d="M7 21h10v-5H7zM7 16C2 16 2 8 8 8.5C9 4 15 4 16 8.5C22 8 22 16 17 16" />
			</svg>
		{/each}
	</span>
	<span class="sr-only">Difficoltà {level} su 5</span>
</p>

<style>
	.difficulty {
		margin: 0.5rem 0;
	}
	.difficulty svg {
		width: 1.5rem;
		height: 1.5rem;
		fill: var(--accent);
		stroke: var(--accent);
		stroke-width: 1.5;
		stroke-linejoin: round;
		opacity: 0.25;
	}
	.difficulty svg.on {
		opacity: 1;
	}
</style>
