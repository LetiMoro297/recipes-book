import { getContext, setContext } from 'svelte';
import { addScreenPath } from '../urls.ts';
import type { Choices } from './choices.ts';
import { discardDraft, loadDraft, saveDraft } from './draft-store.ts';
import { firstOpen, flowOf, reachable, screenById } from './flow.ts';
import type { Draft, FlowKind } from './flow.ts';

/** The draft of one kind while the person answers, kept in the browser's storage at every move. */
export class WizardState {
	draft = $state<Draft>({});
	readonly kind: FlowKind;
	readonly storage: Storage;

	constructor(kind: FlowKind, storage: Storage) {
		this.kind = kind;
		this.storage = storage;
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

	/** Whether the draft was saved: the page is leaving for the saved content, so no screen redirect applies. */
	saved = false;

	/** Discards the saved draft from the storage, and marks it saved so the guard leaves the save's redirect alone. */
	discard() {
		this.saved = true;
		this.draft = {};
		discardDraft(this.storage, this.kind);
	}

	/** The path of the first open screen when `screenId` cannot be reached with the draft, else `undefined`. */
	redirectTarget(screenId: string, choices: Choices) {
		const screen = screenById(this.flow, screenId);
		if (this.saved || !screen || reachable(this.flow, screen, this.draft, choices)) return;
		return addScreenPath(this.kind, firstOpen(this.flow, this.draft, choices).id);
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
