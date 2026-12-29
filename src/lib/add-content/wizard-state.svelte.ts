import { getContext, setContext } from 'svelte';
import type { Choices } from './choices.ts';
import {
	discardSlot,
	draftKey,
	editKey,
	loadDraft,
	loadEdit,
	sameDraft,
	saveSlot
} from './draft-store.ts';
import {
	entryReachable,
	entryScreen,
	firstOpen,
	flowOf,
	reachable,
	screenById,
	screenPath,
	summaryId
} from './flow.ts';
import type { Draft, EntryList, Flow, FlowKind } from './flow.ts';
import { sameSeries } from '../recipe-version.ts';
import { pendingOf } from './lists.ts';
import { withNewEntries } from './new-entries.ts';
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
	/** The key of the draft in the storage. */
	readonly slot: string;
	readonly #prepare: (file: File) => Promise<File>;

	constructor(kind: FlowKind, storage: Storage, prepare = preparePhoto, slot = draftKey(kind)) {
		this.kind = kind;
		this.storage = storage;
		this.slot = slot;
		this.#prepare = prepare;
	}

	get flow(): Flow {
		return flowOf(this.kind, this.draft);
	}

	restore() {
		this.draft = loadDraft(this.storage, this.kind);
	}

	/** Takes the draft of a move between screens and stores it. */
	move(draft: Draft) {
		this.draft = draft;
		saveSlot(this.storage, this.slot, { draft });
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
		discardSlot(this.storage, this.slot);
	}

	/**
	 * The path to show instead of a screen the draft does not reach, else `undefined`: the first open screen, or for
	 * an entry address (`entry`) whose list screen is reached, that list screen.
	 */
	redirectTarget(screenId: string, choices: Choices, entry?: { number: string; field: string }) {
		if (this.saved) return;
		choices = withNewEntries(choices, this.draft);
		const { flow } = this;
		const screen = screenById(flow, screenId);
		if (!screen || !reachable(flow, screen, this.draft, choices))
			return screenPath(flow, flow.editing ? summaryId : firstOpen(flow, this.draft, choices).id);
		if (!entry || (screen.type !== 'list' && screen.type !== 'create')) return;
		const list = screen.id as EntryList;
		const target = entryScreen(list, Number(entry.number), entry.field, this.draft);
		if (target && entryReachable(flow, target, this.draft, choices)) return;
		return screenPath(flow, list);
	}
}

/** An item as its edit starts: its answers, its version and the address of its photo, if any. */
export type StoredItem = { id: string; version: number; draft: Draft; photo?: string };

/** The edit of an existing item: its draft is in the storage only while it differs from the stored item. */
export class EditState extends WizardState {
	readonly start: StoredItem;
	/** The version of the item the changes started from: when it is no longer the stored one, the save is refused. */
	version = $state(0);
	/** Whether some answers differ from those of the stored item. */
	changed = $state(false);
	/** Whether the changes come from the storage. */
	restored = $state(false);
	/** Whether the stored photo is to be removed: only in memory, as the chosen photos. */
	photoRemoved = $state(false);

	constructor(kind: FlowKind, start: StoredItem, storage: Storage, prepare = preparePhoto) {
		super(kind, storage, prepare, editKey(kind, start.id));
		this.start = start;
		this.draft = start.draft;
		this.version = start.version;
	}

	override get flow() {
		return flowOf(this.kind, this.draft, { id: this.start.id });
	}

	override restore() {
		const kept = loadEdit(this.storage, this.kind, this.start.id);
		if (!kept) return;
		// Changes of an earlier recipe at this address.
		if (!sameSeries(this.start.version, kept.version)) return discardSlot(this.storage, this.slot);
		this.version = kept.version;
		this.move(kept.draft);
		this.restored = this.changed;
	}

	/** Takes a draft and stores it; one equal to the stored item leaves nothing in the storage. */
	override move(draft: Draft) {
		this.draft = draft;
		this.changed = !sameDraft(draft, this.start.draft);
		if (this.changed) {
			saveSlot(this.storage, this.slot, { draft, version: this.version });
			return;
		}
		this.version = this.start.version;
		this.restored = false;
		discardSlot(this.storage, this.slot);
	}

	/** Forgets the changes, saved or cancelled. The page is leaving: what it shows stays until then. */
	override discard() {
		this.saved = true;
		discardSlot(this.storage, this.slot);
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

export const editContext = Symbol('edit');
export const setEdit = (edit: EditState) => setContext(editContext, edit);
export const getEdit = () => getContext<EditState>(editContext);
