<script lang="ts">
	import { page } from '$app/state';
	import '../app.css';
	import SiteMenu from '../lib/SiteMenu.svelte';
	import { siteName } from '../lib/site.ts';

	let { children } = $props();
</script>

<header>
	<div class="page">
		<SiteMenu />
		{#if page.route.id !== '/' || page.error}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative -->
			<a href="/">{siteName}</a>
		{/if}
		<span class="spacer"></span>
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
	/* The spacer is as wide as the menu button, so the site name stays centred. */
	header .page {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 0.5rem;
	}
	.spacer {
		width: 2.75rem;
	}
	header a {
		color: var(--color-ink);
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 600;
		text-decoration: none;
	}
</style>
