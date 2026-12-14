<script lang="ts">
	let { href, label }: { href: string; label: string } = $props();
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative -->
<a {href}><span aria-hidden="true">←</span> {label}</a>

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
