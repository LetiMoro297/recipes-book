<script lang="ts">
	import { accessNotConfiguredError, signInTitle } from '../../lib/labels.ts';
	import { pageTitle } from '../../lib/site.ts';
	import SignInForm from '../../lib/SignInForm.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>{pageTitle(signInTitle)}</title>
</svelte:head>

<h1>{signInTitle}</h1>
{#if data.error}<p role="alert">{data.error}</p>{/if}
{#if data.configured}
	<SignInForm />
{:else}
	<p>{accessNotConfiguredError}</p>
{/if}
