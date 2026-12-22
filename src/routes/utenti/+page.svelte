<script lang="ts">
	import {
		createInviteLabel,
		inviteExpiryLabel,
		inviteLinkLabel,
		inviteLinkNote,
		inviteRecipientLabel,
		newInviteLabel,
		noInvitesLabel,
		openInvitesLabel,
		revokeInviteLabel,
		revokeLabel,
		usersLabel
	} from '../../lib/labels.ts';
	import { pageTitle } from '../../lib/site.ts';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>{pageTitle(usersLabel)}</title>
</svelte:head>

<h1>{usersLabel}</h1>

{#if form?.link}
	<div class="link">
		<label for="link">{inviteLinkLabel(form.recipient)}</label>
		<input
			id="link"
			value={form.link}
			readonly
			aria-describedby="link-note"
			onfocus={(event) => event.currentTarget.select()}
		/>
		<p id="link-note">{inviteLinkNote}</p>
	</div>
{/if}

<h2>{newInviteLabel}</h2>
<form method="post" action="?/create">
	<label for="recipient">{inviteRecipientLabel}</label>
	<input
		id="recipient"
		name="recipient"
		value={form?.error ? form.recipient : ''}
		required
		maxlength="60"
		autocomplete="off"
		aria-invalid={form?.error ? 'true' : undefined}
		aria-describedby={form?.error ? 'recipient-error' : undefined}
	/>
	{#if form?.error}<p id="recipient-error" class="error" role="alert">{form.error}</p>{/if}
	<button class="main">{createInviteLabel}</button>
</form>

<h2>{openInvitesLabel}</h2>
{#if data.invites.length}
	<ul>
		{#each data.invites as { id, recipient, expiry } (id)}
			<li>
				<span><strong>{recipient}</strong><br />{inviteExpiryLabel(expiry)}</span>
				<form method="post" action="?/revoke">
					<input type="hidden" name="id" value={id} />
					<button aria-label={revokeInviteLabel(recipient)}>{revokeLabel}</button>
				</form>
			</li>
		{/each}
	</ul>
{:else}
	<p>{noInvitesLabel}</p>
{/if}

<style>
	label {
		font-weight: 600;
	}
	input {
		width: 100%;
		margin: 0.25rem 0 0.75rem;
		padding: 0.6rem 0.5rem;
		border: 1px solid var(--color-line);
		border-radius: 4px;
		background: white;
		color: var(--color-ink);
		font: inherit;
	}
	[aria-invalid='true'] {
		border-color: var(--color-accent);
	}
	.error {
		margin-top: 0;
		color: var(--color-accent);
		font-weight: 600;
	}
	.link {
		padding: 1rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
	}
	.link p {
		margin: 0;
	}
	ul {
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--color-line);
	}
	li span {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	button {
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		background: none;
		color: var(--color-accent);
		font: inherit;
		cursor: pointer;
	}
	.main {
		background: var(--color-accent);
		color: var(--color-paper);
	}
</style>
