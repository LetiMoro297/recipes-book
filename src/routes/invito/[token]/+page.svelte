<script lang="ts">
	import {
		accessNotConfiguredError,
		invalidInviteError,
		invitedNote,
		inviteTitle
	} from '../../../lib/labels.ts';
	import { pageTitle } from '../../../lib/site.ts';
	import SignInForm from '../../../lib/SignInForm.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>{pageTitle(inviteTitle)}</title>
</svelte:head>

<h1>{inviteTitle}</h1>
{#if !data.valid}
	<p>{invalidInviteError}</p>
{:else}
	<p>{invitedNote}</p>
	{#if data.configured}
		<SignInForm />
	{:else}
		<p>{accessNotConfiguredError}</p>
	{/if}
{/if}
