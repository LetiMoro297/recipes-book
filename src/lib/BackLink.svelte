<script lang="ts">
	import { homeLinkLabel } from './labels.ts';
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative -->
<a href="/"><span aria-hidden="true">←</span> {homeLinkLabel}</a>

<style>
	a {
		display: inline-block;
		margin-top: 1rem;
		color: var(--color-accent);
		font-family: var(--font-serif);
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
</style>
