<script lang="ts">
	import { page } from '$app/state';
	import { pageTitle } from '../lib/site.ts';

	const notFound = $derived(page.status === 404);
	const heading = $derived(notFound ? 'Pagina non trovata' : 'Qualcosa è andato storto.');
</script>

<svelte:head>
	<title>{pageTitle(heading)}</title>
</svelte:head>

<h1>{heading}</h1>
{#if !notFound}<p>Errore {page.status}</p>{/if}
<p><a href="/">Torna alla home</a></p>
