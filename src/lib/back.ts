import { goto } from '$app/navigation';

/** Whether a click is a plain primary click, the only one the page takes over: the others go to the browser. */
export const plainClick = (
	e: Pick<MouseEvent, 'button' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>
): boolean => e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;

/** Goes back like the browser's Back when the tab has a previous page of the site, to the home otherwise. */
export const goBack = (): void => {
	const nav = (globalThis as { navigation?: { canGoBack: boolean } }).navigation;
	if (nav?.canGoBack) history.back();
	// eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative
	else goto('/');
};
