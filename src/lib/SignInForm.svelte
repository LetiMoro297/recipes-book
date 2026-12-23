<script lang="ts">
	import { signInLabel } from './labels.ts';
</script>

<form method="post"><button>{signInLabel}</button></form>

<style>
	button {
		padding: 0.6rem 1.25rem;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		background: var(--color-accent);
		color: var(--color-paper);
		font: inherit;
		cursor: pointer;
	}
</style>
