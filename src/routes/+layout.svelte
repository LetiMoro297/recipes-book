<script lang="ts">
	import { page } from '$app/state';
	import { setContext } from 'svelte';
	import '../app.css';
	import BackButton from '../lib/BackButton.svelte';
	import SiteMenu from '../lib/SiteMenu.svelte';
	import { fadeBackKey } from '../lib/ingredient-card-state.svelte.ts';
	import { siteName } from '../lib/site.ts';
	import { parentPath } from '../lib/urls.ts';

	let { children } = $props();

	let faded = $state(false);
	setContext(fadeBackKey, (value: boolean) => (faded = value));
</script>

<header>
	{#if page.data.isOwner === undefined}
		<!-- A visitor has no menu. -->
		<span class="spacer"></span>
	{:else}
		<SiteMenu isOwner={page.data.isOwner} />
	{/if}
	{#if page.route.id !== '/' || page.error}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative -->
		<a href="/">{siteName}</a>
	{/if}
	<span class="spacer"></span>
</header>
<main class="page">
	{@render children()}
</main>
{#if page.route.id !== '/' || page.error}
	<BackButton href={faded ? undefined : page.error ? '/' : parentPath(page.url.pathname)} />
{/if}

<style>
	/* The header spans the screen, so the menu button sits at its left edge. The spacer is as wide as the menu button, so the site name stays centred. */
	header {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 0.5rem;
		border-bottom: 3px double var(--color-line);
		padding: 0.75rem 0;
		text-align: center;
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
