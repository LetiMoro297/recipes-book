import type { Component } from 'svelte';
import type { Choices } from './choices.ts';
import CreateScreen from './CreateScreen.svelte';
import FieldScreen from './FieldScreen.svelte';
import type { Draft, Flow, Screen } from './flow.ts';
import GroupsScreen from './GroupsScreen.svelte';
import ListScreen from './ListScreen.svelte';
import type { PageError } from './page-error.ts';
import type { PhotoStatus } from './photos.ts';
import SummaryScreen from './SummaryScreen.svelte';

/** The props every screen component takes. */
export type ScreenProps = {
	screen: Screen;
	flow: Flow;
	draft: Draft;
	choices: Choices;
	/** The position among the questions; none on an entry screen. */
	progress?: { index: number; total: number };
	/** Leaves the screen with the draft to keep; the page moves to the next or previous screen. */
	onleave: (direction: 'next' | 'back', draft: Draft) => void;
	/** Keeps a changed draft without leaving the screen (the list screen's remove and move). */
	onchange?: (draft: Draft) => void;
	/** The errors of a refused save. */
	errors?: PageError[];
	/** Called when the save succeeded, before the redirect. */
	onsaved?: () => void;
	/** The photos to send with the save, by entry name (`photoSlots`). */
	photos?: Record<string, File>;
	/** The photos being prepared, or that could not be read, by entry name. */
	photoStatus?: Record<string, PhotoStatus>;
	/** Prepares and keeps the photo chosen for an entry, or removes it when no file is given. */
	onphoto?: (entry: string, file?: File) => void;
	/** What the summary of an edit adds; none when adding. */
	edit?: EditProps;
};

export type EditProps = {
	/** The version of the item the edit started from, sent with the save. */
	version: number;
	/** Whether some answers differ from those of the stored item. */
	changed: boolean;
	/** Whether the changes come from an earlier visit. */
	restored?: boolean;
	/** The address of the stored photo, when there is one, and whether it is to be removed. */
	photo?: string;
	photoRemoved?: boolean;
	onphotoremoved?: (removed: boolean) => void;
	/** Discards the changes and leaves the edit. */
	oncancel?: () => void;
};

/** The component of each screen type: a type without one is a type error. */
export const screenComponents: Record<Screen['type'], Component<ScreenProps>> = {
	field: FieldScreen,
	groups: GroupsScreen,
	list: ListScreen,
	create: CreateScreen,
	summary: SummaryScreen
};
