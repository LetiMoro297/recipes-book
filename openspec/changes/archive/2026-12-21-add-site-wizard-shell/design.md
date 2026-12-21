## Context

The core gives the catalogue (`recipeFields`, `ingredientFields`: Italian question and hint, kind, required, options or source), `parseAnswer`, `checkAnswer(field, value, options)`, `choicesOf(field, choices)`, the drafts, `checkAddition` and `save`. The site has Svelte 5 pages, `+page.server.ts` loads, a shared layout and menu, and Vitest tests that render components on the server (`svelte/server`, environment `node`: no DOM). The e2e tests only send HTTP requests: no browser exists. Both limits shape what is tested how (see Tests).

The change is the **shell** of three: this one builds the mechanism and the standalone ingredient; `add-site-wizard-lists` adds the repeatable screens; `add-site-wizard-finish` completes the recipe's save.

## Routes

```
/aggiungi                          choice page (server-rendered, plain links)
/aggiungi/<kind>                   redirects (307) to the first screen of the kind
/aggiungi/<kind>/<screen>          one screen
```

`<kind>` is `ricetta` or `ingrediente` (matcher `addKind` in `src/params.ts`, built from one object in `urls.ts`, like `section`). `<screen>` is the screen id; an unknown id is a 404. A layout `src/routes/aggiungi/[kind=addKind]/+layout.server.ts` loads `choices: readChoices(getDb())` once for every screen of the kind (the only database read of the flow). Paths are built only through `urls.ts` (`addPath`, `addFlowPath(kind)`, `addScreenPath(kind, id)`).

The screen is in the URL, not in client state: the browser's Back and the site's back button move between screens, a reload stays on the screen, and the server can render a screen (question, hint, empty input) so the e2e tests and a slow connection see something real. Screen ids are the **catalogue keys** (`title`, `prep_minutes`, `name`, ...), so the questions and their ids have one source; the summary is `riepilogo`.

## The flow: how a screen is declared (`src/lib/add-content/flow.ts`)

Browser-safe and pure, next to the core's modules, so a terminal flow could use it too.

```
Screen = { id: string; type: 'field'; field: Field } | { id: 'riepilogo'; type: 'summary' }
Flow   = { kind: 'recipe' | 'ingredient'; screens: Screen[] }
```

- `flowOf(kind)` walks the catalogue **in order** and maps each field with `screenOf(field)`; a `list` field maps to no screen here (this is the seam for `add-site-wizard-lists`: it gives `list` fields their own screen types, `lines` and `steps`, and adds the groups question, as new members of the `Screen` union, in the place of the field in the catalogue). The flow ends with the `riepilogo` screen.
- Pure helpers, each one tested: `screenById`, `nextScreen`, `previousScreen` (`undefined` at the ends), `isDone(screen, draft, choices)` (a `field` screen is done when `checkAnswer(field, draft[key], choicesOf(field, choices))` has no error, so a blank optional one is done; `summary` is always done), `reachable(flow, screen, draft, choices)` (every screen before it is done) and `firstOpen(flow, draft, choices)` (the first screen not done, or `riepilogo` when all are). `isDone` switches on `type`: a new type adds one case, nothing else changes.
- **Rendering by type**: one component per screen type, in a map `screenComponents` typed `Record<Screen['type'], Component>` (a new type without its component is a type error). This change has `field` (`FieldScreen.svelte`) and `summary` (`SummaryScreen.svelte`). The step page only looks the screen up and renders its component with the same props: `{ screen, flow, draft, choices, progress, onleave }`.

The conditional screens of the next change (groups) need no new mechanism: `flowOf(kind, draft)` takes the draft, so a screen may be present or absent by its answers; this change passes the draft and ignores it. `reachable`, `firstOpen` and the progress count use the flow of the current draft.

## The answer logic (`src/lib/add-content/wizard.ts`)

Pure functions, the only place that turns an input into a draft change:

- `toInput(field, value)`: the text (a string) or the chosen values (a string array) to show for a draft value.
- `readAnswer(field, input, options)`: for a string input `parseAnswer` then, for a `choice` with a source, `checkAnswer(field, value, options)` (`parseAnswer` has only the field's own options); for an array input (the chosen values, numbers converted when the options are numbers) `checkAnswer` directly. Returns `{ value } | { error }`: the Italian errors are the core's, none written here.
- `commit(draft, field, value)`: a new draft (no mutation) with the key set, or removed when the value is undefined.
- `submit(screen, draft, input, choices, direction)`: `next`: a wrong input gives `{ draft, error }` (draft unchanged) and the screen stays; `back`: a valid input is committed, a wrong one is dropped (the screen's previous answer stays), and the move is never refused.
- `summaryRows(flow, draft, choices)`: for the summary, one `{ screen, label, text }` per field screen, with the label of the option (`choicesOf`) and `—` for a skipped one.
- `progress(flow, screen)`: `{ index, total }` counting the question screens only.

## The draft: where it lives and how it reaches the server

**Held in the browser, in `localStorage`, one slot per kind** (`ricettario:aggiungi:ricetta`, `…:ingrediente`), as JSON `{ v: 1, draft }`. Why `localStorage` and not `sessionStorage` or memory: a recipe is typed in many minutes and losing it to an accidental reload, a closed tab or a phone that reloads the page is the worst failure of the wizard; the content is not secret; one slot per kind keeps the model simple. Costs, accepted: a stale draft stays until it is saved or discarded (the choice page shows it and offers "Riprendi" / "Ricomincia"), and two tabs share the slot (last write wins; single user).

`src/lib/add-content/draft-store.ts` takes the `Storage` as a parameter (tests pass a fake): `loadDraft(storage, kind)`, `saveDraft(storage, kind, draft)`, `discardDraft(storage, kind)`, `hasDraft(storage, kind)`. A stored draft is **untrusted**: loading drops every key that is not a field of the kind, every value of the wrong type or failing `checkAnswer` (without the options of a source, which the store does not know: the screen checks them again), a wrong version or invalid JSON gives an empty draft. Storage that throws (disabled, full) never breaks the wizard: it keeps working in memory and nothing persists.

**When it is written**: at every move (next or back), with the answers valid so far. The text being typed on the screen is not stored: a reload loses that one unsaved answer, not the earlier ones.

**Restore**: the server renders every screen with an empty draft (it has no draft). The wizard layout (`+layout.svelte`) creates the draft state (`$state`), and on mount restores it from the store, sets `ready`, and re-creates the screen (`{#key ready}`) so the input shows the restored value; if the screen is not `reachable` with the restored draft (a URL typed or bookmarked), it goes to `firstOpen` with `replaceState`. The draft is passed to the screens through a context (`getWizard()`), not through props of every page.

**It reaches the server only at the end**: nothing is sent while the person answers. The summary's save is a form whose one hidden field `draft` holds the JSON of the draft; the server action treats it as untrusted (below). The browser draft is discarded only after the server answered with a redirect (success).

Without JavaScript the questions are shown but nothing can be answered: a `<noscript>` message says the page needs JavaScript. The choice page and the menu work without it.

## Back, next, errors, progress

- **One form per screen**; Enter submits it ("Avanti"). The buttons are "Precedente" and "Avanti" ("Salta" instead of "Avanti" while an optional field is blank); the names avoid "Indietro", which the site's back button already has. On the first screen "Precedente" is a link to the choice page; on `riepilogo` it goes to the last question.
- **Errors at once**: the error of `readAnswer` is recomputed on every change of the input (not before the person has touched it, so a screen does not open red; pressing "Avanti" counts as touched), shown under the input in a paragraph with `role="alert"` and `aria-invalid` on the input, linked to it by `aria-describedby`. "Avanti" stays enabled (a disabled button hides the reason); with an error it does nothing but show it and keep the focus.
- **Moves** are SvelteKit navigations (`goto` to `addScreenPath`), so every screen is a history entry.
- **Progress**: a line "Domanda 3 di 11" and a `<progress>` in the palette.
- **Inputs by kind** (`FieldScreen.svelte`, `ChoicesInput.svelte`): `text` a line input; `longtext` a textarea; `integer` and `number` a text input with `inputmode` (never `type="number"`: it hides what was typed, and `parseAnswer` gives the Italian error); `choice` a `<select>` with a blank first option ("Scegli…") for an optional one; `choices` a list of the chosen values in the order picked, each with a remove button, and a `<select>` of the values not yet chosen (an ordered, repetition-free pick: `origin` needs the order, and 249 countries do not fit checkboxes). Options come from `choicesOf(field, choices)`. A choice field with no options shows "Nessuna scelta disponibile." (and a required one cannot be answered, the import would refuse a made-up value anyway).
- The question is the `h1`; the hint a paragraph below it; the page `<title>` is "<question> – Ricettario collaborativo"; above the `h1` a small line "Nuova ricetta" or "Nuovo ingrediente".

## The summary and the ingredient save

`SummaryScreen.svelte` lists `summaryRows` with a "Modifica" link to each screen. For the **recipe** it ends with a note that ingredients and steps are not available yet and has no save: **this is the last screen of the recipe path in this change**, and the point where `add-site-wizard-lists` inserts its screens (before `riepilogo`) and `add-site-wizard-finish` adds the save. For the **ingredient**, `riepilogo` is the last screen of the change: a form with the hidden `draft` and "Salva l'ingrediente", `use:enhance` so the page stays and the errors appear in it.

The action (`+page.server.ts` of the screen route, `actions.save`; any other kind or screen is refused with 404):

1. `parseIngredientDraft(unknown, choices)` (`src/lib/server/add-content/submit.ts`): reads the JSON of the field, keeps only the catalogue's keys, and runs `checkAnswer` on each with `choicesOf` options **on the server**, so a hand-built request cannot bypass the screens. Wrong shape or values give `fail(400, { errors })`, each `{ field, message }` in Italian.
2. `checkAddition({ ingredients: [draft] }, readExisting(defaultContentPath()))`. `ok: false` gives `fail(422, …)` with the `errors` of the new file (`field` and message) and the `contentErrors` (existing content broken) formatted with `formatErrors`.
3. `save(check, getDb(), { defaultContentPath(), defaultPhotosPath(), defaultPhotosInboxPath() })` (the paths of `src/lib/server/content/paths.ts`, as the import script). `ok: false` gives `fail(500, { message, errors })` (the Italian message of `save`; the import's errors as `formatErrors` prints them). `ok: true` gives `redirect(303, ingredientPath(id))`.

The page shows the errors above the form, each with a link "Correggi" to the screen whose id is the error's `field` (the `name` screen for "the id already exists"); an error without a screen (a field with no screen in this change, or none) is only text. This error list and the field-to-screen link are what `add-site-wizard-finish` reuses for a recipe. The client discards the stored draft when the enhanced form's result is a redirect, before following it.

The result's `photoFolder` is not shown here: the redirect goes straight to the ingredient page; the hint where to drop the photo is the finish change's.

`src/routes/` never writes a file: the action calls `save` and nothing else (a test greps the routes for `node:fs`).

## The choice page

`/aggiungi` is a plain server-rendered page: `h1` "Cosa vuoi aggiungere?", two links "Una ricetta" (`/aggiungi/ricetta`) and "Un ingrediente" (`/aggiungi/ingrediente`), with one line saying an ingredient can be added on its own. On mount, if a draft exists for a kind (`hasDraft`), its link is replaced by "Riprendi la ricetta iniziata" (to `firstOpen` of the stored draft) and "Ricomincia" (`discardDraft`, then the first screen), so a started draft is never continued by mistake. Without JavaScript only the plain links show.

## Menu

`menuEntries` gets a third entry, "Aggiungi" → `/aggiungi`, after "Ingredienti" (an action, not a section). The current-entry rule is unchanged (exact path): the entry is current on `/aggiungi` only, not on the screens below it. The texts are in `labels.ts`.

## Security and risks

- **Accepted risk: the pages that write content are always available**, no localhost guard, no login (the human's decision). Anyone who reaches the site can add recipes and ingredients and make the server write files into `content/` and re-import. Today the server listens on loopback only (`HOST`), so it means the owner's machine. The roadmap idea "Share the app with friends through Tailscale" says: **block the pages that write content before opening the site**; that change must guard `/aggiungi` and its action (this change adds no hook for it beyond keeping every write behind one action, `save`).
- **The action trusts nothing from the form**: the draft is re-validated and re-checked on the server (above); `save` writes only `<kind>s/<id>.yaml` under the content folder with exclusive creation, never overwriting; the YAML text is made by the core's serializer, so a typed value cannot add keys.
- **Texts typed by the person** are shown only as text (Svelte escaping; no `{@html}`).
- **Hosting is undecided and a cloud database as the source of truth is possible**: the site reaches content only through the core (`readChoices`, `readExisting`, `checkAddition`) and `save`; no new write code. A cloud move changes those server modules and the wizard does not change. ADR 0002 stays as is.
- No new ADR: the decisions are technical or already decided by the human and recorded in the roadmap and here.

## Tests

- **Unit** (Vitest, node): all the logic in the pure modules (`flow`, `wizard`, `draft-store` with a fake `Storage`, `parseIngredientDraft`, the action's steps on a temporary content folder and database); each component rendered on the server with given props (`render` from `svelte/server`) for what it shows (question, hint, input per kind, options, error, progress, buttons, links, summary rows); the menu and the paths.
- **e2e** (HTTP only): the menu entry in every page's header; `GET /aggiungi`; `GET /aggiungi/ricetta` redirects; a screen is served with its question and hint and the options of the temporary database; an unknown screen and an unknown kind are 404; the ingredient save (`POST` of the form with the `Origin` header set, SvelteKit refuses a form post without it): the file appears in the temporary content folder, the ingredient page answers 200, a repeated post is refused with the id error, a broken draft is refused and writes nothing; the recipe `riepilogo` has no save form. The e2e use the temporary content folder of `e2e/support.ts`, never `content/` or `data/`.
- **Manual** (`docs/manual-steps.md`, section "Aggiungi"): what only a browser shows or does: clicking through the screens, Avanti/Precedente moving between history entries, the error appearing while typing, the restored draft after a reload and after closing the tab, "Riprendi" and "Ricomincia", the look at 360 and 1280 px, focus after an error, the draft cleared after a saved ingredient. The roadmap idea "Browser e2e tests" would cover them.

## Runtime dependencies

None. `localStorage` and the HTML elements are the platform's; `enhance` and `goto` are SvelteKit's.

## Decisions to know

- **Screen in the URL, draft in `localStorage`** (not a server session): no server state, no cookies, nothing written before the save; the URL gives Back and reload for free.
- **The ingredient save lives in this change** (not only in `finish`): it is the smallest real end of a path and it fixes the server seam (untrusted form, check, `save`, redirect, error list) once; `add-site-wizard-finish` extends the same action for a recipe with its pending ingredients.
- **No early "this id exists" check on the first question**: the core's check is the authority and runs at the end; the error then links to the name screen. A live check would add a server round trip and a second place for the rule.
- **`ORIGIN` is set by `npm start` and `npm run site`** (`http://localhost:<PORT>` unless already set; `siteOrigin` in `src/lib/server/site-command.ts` for the script): without it adapter-node takes the site's own origin as `https://…`, and SvelteKit's origin check refuses every form post over `http`, the save included. The check stays on; the site is opened at `localhost`, as the README and `npm run site` do.
