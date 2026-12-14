<script lang="ts">
	import { page } from '$app/state';
	import '../app.css';
	import { siteName } from '../lib/site.ts';

	let { children } = $props();
</script>

<header>
	<!-- On the home the embroidered title is the site name; an error shown at `/` keeps the link. -->
	<div class="page">
		{#if page.route.id !== '/' || page.error}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative -->
			<a href="/">{siteName}</a>
		{/if}
	</div>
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
