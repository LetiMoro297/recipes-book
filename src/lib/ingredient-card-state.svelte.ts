import { tick } from 'svelte';

export const ingredientCardId = 'ingredient-card';
/** The layout's context through which a page asks for the faded back arrow. */
export const fadeBackKey = Symbol('fade-back');

/** Whether 18rem are free to the right of the centred content. */
export const hasRoom = (viewport: number, contentRem: number, rootFontSize: number) =>
	(viewport - contentRem * rootFontSize) / 2 >= 18 * rootFontSize;

/** The ingredient card of a page whose centred content is `contentRem` wide. */
export const ingredientCardState = (contentRem: number) => {
	let id = $state<string | null>(null);
	let opener: HTMLElement | undefined;
	const room = () => {
		const root = document.documentElement;
		return hasRoom(root.clientWidth, contentRem, parseFloat(getComputedStyle(root).fontSize));
	};
	const close = () => {
		id = null;
	};
	return {
		contentRem,
		get id() {
			return id;
		},
		close,
		/** A click on an ingredient name: without room, or when modified, it stays a link. */
		open(event: MouseEvent & { currentTarget: HTMLElement }, ingredient: string) {
			const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
			if (event.button !== 0 || modified || !room()) return;
			event.preventDefault();
			id = ingredient;
			opener = event.currentTarget;
			tick().then(() => document.getElementById(ingredientCardId)?.focus({ preventScroll: true }));
		},
		escape() {
			close();
			opener?.focus();
		},
		/** A click anywhere: closes the card unless made on it, on an ingredient name or on the faded arrow. */
		clickOutside(event: Event) {
			const kept = `#${ingredientCardId}, [data-ingredient-name], a[aria-disabled]`;
			if (!(event.target as Element).closest(kept)) close();
		},
		resize() {
			if (id && !room()) close();
		}
	};
};
