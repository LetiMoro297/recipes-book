import { getContext, setContext } from 'svelte';
import { addScreenPath } from '../urls.ts';
import type { Choices } from './choices.ts';
import { discardDraft, loadDraft, saveDraft } from './draft-store.ts';
import { entryReachable, entryScreen, firstOpen, flowOf, reachable, screenById } from './flow.ts';
import type { Draft, EntryList, FlowKind } from './flow.ts';
import { pendingOf } from './lists.ts';
import { photoSlots } from './photos.ts';
import type { PhotoStatus } from './photos.ts';
import { preparePhoto } from './shrink.ts';

/** The draft of one kind while the person answers, kept in the browser's storage at every move. */
export class WizardState {
	draft = $state<Draft>({});
	/** The chosen photos, prepared to be sent, by entry name (`photoSlots`): only in memory, never in the storage. */
	photos = $state<Record<string, File>>({});
	/** The photos being prepared, or whose last choice could not be read, by entry name. */
	photoStatus = $state<Record<string, PhotoStatus>>({});
	/** The number of the last choice of each entry: a preparation that ends after a newer choice is dropped. */
	#choices: Record<string, number> = {};
	#lastChoice = 0;
	readonly kind: FlowKind;
	readonly storage: Storage;
	readonly #prepare: (file: File) => Promise<File>;

	constructor(kind: FlowKind, storage: Storage, prepare = preparePhoto) {
		this.kind = kind;
		this.storage = storage;
		this.#prepare = prepare;
	}

	get flow() {
		return flowOf(this.kind, this.draft);
	}

	restore() {
		this.draft = loadDraft(this.storage, this.kind);
	}

	/** Takes the draft of a move between screens and stores it. */
	move(draft: Draft) {
		this.draft = draft;
		saveDraft(this.storage, this.kind, draft);
	}

	/**
	 * Prepares the photo chosen for an entry and keeps it, or removes it when no file is given. The last choice wins;
	 * a file that cannot be read leaves the photo chosen before.
	 */
	async setPhoto(entry: string, file?: File) {
		const choice = ++this.#lastChoice;
		this.#choices[entry] = choice;
		if (!file) {
			delete this.photos[entry];
			delete this.photoStatus[entry];
			return;
		}
		this.photoStatus[entry] = 'preparing';
		const ready = await this.#prepare(file).catch(() => undefined);
		if (this.#choices[entry] !== choice) return;
		if (ready) {
			this.photos[entry] = ready;
			delete this.photoStatus[entry];
		} else this.photoStatus[entry] = 'unreadable';
	}

	/** The chosen photos that apply to the draft: the item's and those of its pending new ingredients. */
	photosToSend(choices: Choices): Record<string, File> {
		const pending = this.kind === 'recipe' ? pendingOf(this.draft, choices) : [];
		return Object.fromEntries(
			photoSlots(this.kind, pending)
				.filter(({ entry }) => this.photos[entry])
				.map(({ entry }) => [entry, this.photos[entry]])
		);
	}

	/** Whether the draft was saved: the page is leaving for the saved content, so no screen redirect applies. */
	saved = false;

	/** Discards the saved draft from the storage and its photos, and marks it saved so the guard leaves the save's redirect alone. */
	discard() {
		this.saved = true;
		this.draft = {};
		this.photos = {};
		this.photoStatus = {};
		this.#choices = {};
		discardDraft(this.storage, this.kind);
	}

	/**
	 * The path to show instead of a screen the draft does not reach, else `undefined`: the first open screen, or for
	 * an entry address (`entry`) whose list screen is reached, that list screen.
	 */
	redirectTarget(screenId: string, choices: Choices, entry?: { number: string; field: string }) {
		if (this.saved) return;
		const open = addScreenPath(this.kind, firstOpen(this.flow, this.draft, choices).id);
		const screen = screenById(this.flow, screenId);
		if (!screen || !reachable(this.flow, screen, this.draft, choices)) return open;
		if (!entry || (screen.type !== 'list' && screen.type !== 'create')) return;
		const list = screen.id as EntryList;
		const target = entryScreen(list, Number(entry.number), entry.field, this.draft);
		if (target && entryReachable(this.flow, target, this.draft, choices)) return;
		return addScreenPath(this.kind, list);
	}
}

/** The browser's `localStorage`, or a stand-in whose calls throw (caught by the store) when it is not available. */
export function browserStorage(): Storage {
	try {
		return localStorage;
	} catch {
		return {} as Storage;
	}
}

export const wizardKey = Symbol('wizard');
export type Wizards = Record<FlowKind, WizardState>;

export const setWizards = (wizards: Wizards) => setContext(wizardKey, wizards);
export const getWizard = (kind: FlowKind) => getContext<Wizards>(wizardKey)[kind];
