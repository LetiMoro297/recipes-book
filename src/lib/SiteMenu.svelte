<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { closeMenuLabel, menuLabel, signOutLabel } from './labels.ts';
	import { currentEntry, menuEntries } from './site-menu.ts';
	import { signOutPath } from './urls.ts';

	let { isOwner }: { isOwner: boolean } = $props();

	let menuButton: HTMLButtonElement;
	let closeButton: HTMLButtonElement;
	let drawer: HTMLElement;

	const current = $derived(currentEntry(page.url.pathname));

	// hidePopover() throws on a closed popover in some browsers.
	const hide = () => drawer.matches(':popover-open') && drawer.hidePopover();

	// The layout stays mounted across client navigations: close the drawer after an entry is chosen.
	afterNavigate(hide);

	const ontoggle = (event: ToggleEvent) => {
		if (event.newState === 'open') closeButton.focus();
	};

	// Focus leaving for the dimmed page closes the drawer; `null` (click on nothing) is light dismiss's job.
	const onfocusout = (event: FocusEvent) => {
		const next = event.relatedTarget as Node | null;
		if (next && !drawer.contains(next) && next !== menuButton) hide();
	};
</script>

<button bind:this={menuButton} type="button" aria-label={menuLabel} popovertarget="site-menu">
	<span aria-hidden="true">☰</span>
</button>
<nav bind:this={drawer} id="site-menu" popover aria-label={menuLabel} {ontoggle} {onfocusout}>
	<button
		bind:this={closeButton}
		type="button"
		aria-label={closeMenuLabel}
		popovertarget="site-menu"
		popovertargetaction="hide"
	>
		<span aria-hidden="true">✕</span>
	</button>
	<ul>
		{#each menuEntries(isOwner) as entry (entry.href)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative -->
				<a href={entry.href} aria-current={entry === current ? 'page' : undefined}>{entry.label}</a>
			</li>
		{/each}
	</ul>
	<form method="post" action={signOutPath}><button>{signOutLabel}</button></form>
</nav>

<style>
	button {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: none;
		background: none;
		color: var(--color-ink);
		font-size: 1.5rem;
		line-height: 1;
		cursor: pointer;
	}
	button:focus-visible,
	a:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
	nav {
		position: fixed;
		inset: 0 auto 0 0;
		width: min(18rem, 85vw);
		height: auto;
		margin: 0;
		padding: 0.75rem 1rem;
		border: none;
		border-right: 1px solid var(--color-line);
		background: var(--color-paper);
		color: var(--color-ink);
		box-shadow: 4px 0 16px rgb(0 0 0 / 0.15);
		overflow-y: auto;
		transform: translateX(-100%);
	}
	nav:popover-open {
		transform: none;
	}
	nav::backdrop {
		background: var(--color-ink);
		opacity: 0;
	}
	nav:popover-open::backdrop {
		opacity: 0.25;
	}
	ul {
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}
	a {
		display: block;
		padding: 0.5rem 0.75rem;
		border-left: 4px solid transparent;
		color: var(--color-ink);
		font-family: var(--font-serif);
		font-size: 1.375rem;
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
	a[aria-current='page'] {
		border-left-color: var(--color-accent);
		font-weight: 700;
		text-decoration: none;
	}
	form {
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--color-line);
	}
	form button {
		width: auto;
		padding: 0 1rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		color: var(--color-accent);
		font-family: inherit;
		font-size: 1rem;
	}
	@media (prefers-reduced-motion: no-preference) {
		nav,
		nav::backdrop {
			transition:
				transform 200ms ease-out,
				opacity 200ms ease-out,
				display 200ms allow-discrete,
				overlay 200ms allow-discrete;
		}
		@starting-style {
			nav:popover-open {
				transform: translateX(-100%);
			}
			nav:popover-open::backdrop {
				opacity: 0;
			}
		}
	}
</style>
