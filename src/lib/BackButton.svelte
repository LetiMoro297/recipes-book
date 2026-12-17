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
<a href="/" aria-label={backLabel} {onclick}><span aria-hidden="true">←</span></a>

<style>
	a {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid var(--color-ink);
		border-radius: 0.5rem;
		background: var(--color-paper);
		color: var(--color-ink);
		font-family: var(--font-serif);
		font-size: 1.5rem;
		line-height: 1;
		text-decoration: none;
		box-shadow: 0 2px 8px rgb(0 0 0 / 0.15);
	}
	a:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
</style>
