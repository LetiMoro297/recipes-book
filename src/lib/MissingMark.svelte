<script lang="ts">
	import { missingMarkLabel } from './labels.ts';
</script>

<svg viewBox="0 0 24 22" role="img" aria-label={missingMarkLabel}>
	<title>{missingMarkLabel}</title>
	<path d="M12 1 23 21H1Z" fill="#f5c542" stroke="currentColor" stroke-width="1.5" />
	<path d="M12 8v6M12 17v1.5" stroke="currentColor" stroke-width="2.5" />
</svg>

<style>
	svg {
		width: 1.25rem;
		height: 1.15rem;
		vertical-align: middle;
		color: var(--color-ink);
	}
</style>
