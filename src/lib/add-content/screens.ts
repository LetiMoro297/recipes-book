import type { Component } from 'svelte';
import type { Choices } from './choices.ts';
import FieldScreen from './FieldScreen.svelte';
import type { Draft, Flow, Screen } from './flow.ts';
import type { PageError } from './page-error.ts';
import SummaryScreen from './SummaryScreen.svelte';

/** The props every screen component takes. */
export type ScreenProps = {
	screen: Screen;
	flow: Flow;
	draft: Draft;
	choices: Choices;
	progress: { index: number; total: number };
	/** Leaves the screen with the draft to keep; the page moves to the next or previous screen. */
	onleave: (direction: 'next' | 'back', draft: Draft) => void;
	/** The errors of a refused save. */
	errors?: PageError[];
	/** Called when the save succeeded, before the redirect. */
	onsaved?: () => void;
};

/** The component of each screen type: a type without one is a type error. */
export const screenComponents: Record<Screen['type'], Component<ScreenProps>> = {
	field: FieldScreen,
	summary: SummaryScreen
};
