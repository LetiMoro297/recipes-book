<script lang="ts">
	/** The photo cropped to a frame of the given aspect ratio, or a decorative placeholder. */
	let { src, alt, ratio }: { src: string | undefined; alt: string; ratio: '1 / 1' | '4 / 3' } =
		$props();
</script>

<div class="photo" style:aspect-ratio={ratio}>
	{#if src}
		<img {src} {alt} />
	{:else}
		<svg viewBox="0 0 100 100" aria-hidden="true">
			<circle class="plate" cx="50" cy="50" r="40" />
			<path class="leaf" d="M30 66C28 38 48 26 72 28C74 52 58 68 30 66Z" />
			<path class="vein" d="M30 66C42 52 54 42 66 34" />
		</svg>
	{/if}
</div>

<style>
	.photo {
		background: var(--accent-soft);
		border: 1px solid var(--color-line);
	}
	img,
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	img {
		object-fit: cover;
	}
	.plate {
		fill: var(--color-paper);
		stroke: var(--accent);
		stroke-width: 2;
	}
	.leaf {
		fill: var(--accent);
	}
	.vein {
		fill: none;
		stroke: var(--color-paper);
		stroke-width: 2;
	}
</style>
