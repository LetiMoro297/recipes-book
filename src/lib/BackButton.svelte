<script lang="ts">
	import { goBack, plainClick } from './back.ts';
	import { backLabel } from './labels.ts';

	let { onback }: { onback?: () => void } = $props();

	const onclick = (e: MouseEvent) => {
		if (!plainClick(e)) return;
		e.preventDefault();
		(onback ?? goBack)();
	};
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative -->
<a href="/" aria-label={backLabel} {onclick}>
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M9 3L4 8L9 13M4 8H15A5 5 0 0 1 20 13V20" />
	</svg>
</a>

<style>
	a {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3.5rem;
		height: 3.5rem;
		border: 1px solid var(--color-ink);
		border-radius: 0.5rem;
		background: var(--color-paper);
		color: var(--color-ink);
		text-decoration: none;
		box-shadow: 0 2px 8px rgb(0 0 0 / 0.15);
	}
	svg {
		width: 2.25rem;
		height: 2.25rem;
	}
	a:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
</style>
