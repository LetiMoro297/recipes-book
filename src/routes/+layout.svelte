<script lang="ts">
	import '../app.css';
	import { siteName } from '../lib/site.ts';

	let { children } = $props();
</script>

<header>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative -->
	<div class="page"><a href="/">{siteName}</a></div>
</header>
<main class="page">
	{@render children()}
</main>

<style>
	header {
		border-bottom: 3px double var(--color-line);
		padding: 0.75rem 0;
		text-align: center;
	}
	header a {
		color: var(--color-ink);
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 600;
		text-decoration: none;
	}
</style>
