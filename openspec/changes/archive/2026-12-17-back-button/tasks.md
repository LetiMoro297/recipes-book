## 1. Behaviour and label

- [x] 1.1 `src/lib/labels.ts`: add `export const backLabel = 'Indietro';` next to `menuLabel`
- [x] 1.2 `src/lib/back.ts` (new), with a one-line comment on each export:
  - `plainClick(e: Pick<MouseEvent, 'button' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>): boolean`: true only when `e.button === 0` and no modifier key is pressed
  - `goBack(): void`: read `navigation` as `(globalThis as { navigation?: { canGoBack: boolean } }).navigation`; if its `canGoBack` is true call `history.back()`, otherwise call `goto('/')` (`goto` from `$app/navigation`; put `// eslint-disable-next-line svelte/no-navigation-without-resolve -- the app has no base path, and resolve() would make the link relative` above that line, as in `src/routes/schedario/+page.svelte`)
- [x] 1.3 `src/lib/back.test.ts` (new, Vitest; mock `$app/navigation` with `vi.hoisted` and `vi.mock` as `src/lib/SiteMenu.test.ts` does; replace `history.back` and `globalThis.navigation` with `vi.stubGlobal`, and call `vi.unstubAllGlobals()` and `vi.clearAllMocks()` in `afterEach`). Tests, named after the scenarios of `specs/back-button/spec.md`:
  - "goes back when there is a previous page": stub `navigation = { canGoBack: true }` and `history = { back: vi.fn() }`; `history.back` called once, `goto` not called
  - "goes to the home when there is none": `canGoBack: false`, then no `navigation` stub at all (`vi.stubGlobal('navigation', undefined)`); each time `goto` called once with `/`, `history.back` not called
  - "takes over only plain primary clicks": the six clicks of the scenario give true, false, false, false, false, false
  - Run `npm run test:unit -- src/lib/back.test.ts`: it passes. Then temporarily make `goBack()` always call `goto('/')` and check the first test fails; restore it

## 2. The button

- [x] 2.1 `src/lib/BackButton.svelte` (new): props `{ onback }: { onback?: () => void }`. Markup exactly `<a href="/" aria-label={backLabel} onclick={...}><span aria-hidden="true">←</span></a>`, with an `eslint-disable-next-line svelte/no-navigation-without-resolve` comment (same text as in `BackLink.svelte`) above the `<a>`. The click handler: `if (!plainClick(e)) return; e.preventDefault(); (onback ?? goBack)();`. Style (scoped, element selector `a`, no class, only `var(--…)` colours from `src/app.css`): `position: fixed; right: 1rem; bottom: 1rem; z-index: 10;` a flex box centring the arrow, `width: 2.75rem; height: 2.75rem;`, `border: 1px solid var(--color-ink); border-radius: 0.5rem;`, `background: var(--color-paper); color: var(--color-ink);`, `font-family: var(--font-serif); font-size: 1.5rem; line-height: 1; text-decoration: none;`, `box-shadow: 0 2px 8px rgb(0 0 0 / 0.15);`, and `a:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }`
- [x] 2.2 `src/lib/BackButton.test.ts` (new; render with `svelte/server` as in `src/lib/SiteMenu.test.ts`, mocking `$app/navigation`; strip comments and ` ?class="svelte-\w+"` from the output). Tests:
  - the HTML is exactly `<a href="/" aria-label="Indietro"><span aria-hidden="true">←</span></a>`
  - the style source (read `src/lib/BackButton.svelte` with `readFileSync`) contains `position: fixed`, `var(--color-paper)`, `var(--color-ink)`, `var(--color-accent)` and no `#` colour literal (`/#[0-9a-f]{3,8}\b/i` does not match)
  - Run `npm run test:unit -- src/lib/BackButton.test.ts`: it passes
- [x] 2.3 `src/routes/+layout.svelte`: import `BackButton` (`../lib/BackButton.svelte`) and render `<BackButton />` right after `</main>`, inside the same condition as the site-name link: `{#if page.route.id !== '/' || page.error}<BackButton />{/if}`

## 3. Card index

- [x] 3.1 `src/routes/schedario/+page.svelte`: import `BackButton` and render `<BackButton onback={close} />` inside the `<dialog>`, as its last child, after the `<div class="card-slot">`. Nothing else changes in this file. Check by reading the dialog's CSS that no `transform`, `filter` or `contain` is set on the `dialog` (it would break `position: fixed` of the button); if one is, stop and report it
- [x] 3.2 `src/routes/schedario/page.test.ts`: add a test "the card dialog repeats the back button, wired to close" that reads `src/routes/schedario/+page.svelte` with `readFileSync` and checks that `<BackButton onback={close} />` appears between `<dialog` and `</dialog>`. Run `npm run test:unit -- src/routes/schedario/page.test.ts`

## 4. End-to-end tests

- [x] 4.1 `e2e/back-button.spec.ts` (new; same structure as `e2e/site-menu.spec.ts`: `serve(content({ 'pasta-aglio-olio': 'Pasta aglio e olio' }, { aglio: 'Aglio' }))`, `site.get`, `afterAll` stop). Tests:
  - for `/schedario`, `/ingredienti`, `/ingredienti/aglio`, `/ricette/pasta-aglio-olio` and `/no-such-page`: the HTML (comments and `class="svelte-…"` stripped) contains `<a href="/" aria-label="Indietro"><span aria-hidden="true">←</span></a>` exactly once, after `</main>`, and the `<header>…</header>` does not contain it
  - for `/`: the HTML contains neither `aria-label="Indietro"` nor `←`
- [x] 4.2 `e2e/site.spec.ts`, test "neither the home, the card index nor the ingredient list has a back link": check only the `<main>…</main>` part of each HTML (`html.match(/<main[\s\S]*<\/main>/)?.[0] ?? ''`, and expect it to be non-empty) for `/←|Scheda ricetta/`; rename the test "…has a back link in its content" if needed. `e2e/ingredient-list.spec.ts` (the `expect(html).not.toContain('←')` line): the same, on the `<main>` part
- [x] 4.3 Run `npm run build`, then `npm run test:e2e -- e2e/back-button.spec.ts e2e/site.spec.ts e2e/ingredient-list.spec.ts e2e/site-menu.spec.ts e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts`: all pass

## 5. Documentation

- [x] 5.1 `README.md`: in the description paragraph (after the sentence about the header and menu) add: every page except the home has a back button fixed at the bottom right ("←", `src/lib/BackButton.svelte`): it goes back like the browser's Back, to the home when the site has no previous page, and on `/schedario` it first closes an open card (a second button is rendered inside the card's dialog). In "Manual steps", add a section `### Back button` after `### Menu` with one bullet per manual scenario of `specs/back-button/spec.md` (**Look**, **Back through the site**, **Opened directly**, **Without JavaScript**, **Card opened from a tab**, **Card opened from the address**, **Above the dimming**), each written as the other bullets of the file (what to do, what to see), and in the "Back link" bullet of "Look and layout" add that the fixed back button is a different element
- [x] 5.2 Do not edit `openspec/specs/` and `docs/roadmap.md` (the Orchestrator does it at the archive)

## 6. Checks

- [x] 6.1 Run the local checks: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`; fix what they report. Run `npm run format` first if only formatting fails
- [x] 6.2 If a browser is available, do the manual scenarios of `specs/back-button/spec.md`; otherwise say in the hand-over that they were not seen (the human checks them by eye)

## 7. After the human's review: the drawn arrow

- [x] 7.1 `src/lib/BackButton.svelte`: replace `<span aria-hidden="true">←</span>` with the inline SVG of design.md ("The arrow is an inline SVG"), attributes in this order: `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`, containing the single `<path d="M9 3L4 8L9 13M4 8H15A5 5 0 0 1 20 13V20" />`. The `<a>` keeps its other attributes and the click handler. Style: in `a`, set `width` and `height` to `3.5rem` and remove `font-family`, `font-size` and `line-height`; add `svg { width: 2.25rem; height: 2.25rem; }`. The file no longer contains the character "←"
- [x] 7.2 `src/lib/BackButton.test.ts`: the test of the HTML now checks (after stripping comments and ` ?class="svelte-\w+"`) that the output starts with `<a href="/" aria-label="Indietro"><svg `, contains `aria-hidden="true"`, `fill="none"`, `stroke="currentColor"` and exactly one `<path`, ends with `</a>`, and does not contain "←" nor `<img`. The style test also checks that the source contains `3.5rem` and `2.25rem` and does not contain "←". Run `npm run test:unit -- src/lib/BackButton.test.ts`: it passes
- [x] 7.3 `e2e/back-button.spec.ts`: wherever it expects `<a href="/" aria-label="Indietro"><span aria-hidden="true">←</span></a>`, expect instead `<a href="/" aria-label="Indietro"><svg ` exactly once (after `</main>`, not in the `<header>`), the `<a …>…</a>` element containing `aria-hidden="true"`, `fill="none"` and `stroke="currentColor"` and no "←". For `/`: it contains no `aria-label="Indietro"` (drop the check for "←", the home may not contain it anyway). The checks of `e2e/site.spec.ts` and `e2e/ingredient-list.spec.ts` stay as they are
- [x] 7.4 Run `npm run build`, then `npm run test:e2e -- e2e/back-button.spec.ts e2e/site.spec.ts e2e/ingredient-list.spec.ts`: all pass
- [x] 7.5 If a browser is available, look at the button at 360 and 1280 px and compare with the spec ("Back button look"): a chevron pointing left at the top left, a shaft going right and curving down at its right end, round caps, about as tall as wide, clearly larger than before. Otherwise say in the hand-over that it was not seen

## 8. After the human's review: shorter README

- [x] 8.1 `README.md`, "Description": replace the sentence added for the back button ("Every page except the home also has a back button fixed at the bottom right (…)") with one short sentence, for example: "Every page except the home also has a back button at the bottom right: it goes back like the browser's Back, or to the home when there is no previous page, and it closes an open card first." No mention of the character "←" and no implementation detail (the details are in the specs)
- [x] 8.2 `README.md`, "Manual steps" → "### Back button": keep the one-line intro (`Run npm run build && npm start …`) and replace the seven bullets with three or four short bullets, one or two lines each, covering only what the eye checks: **Look** (a rounded rectangle with a large drawn return arrow, cream and brown, fixed at the bottom right at 360 and 1280 px while scrolling, hiding no control); **Ways back** (through the site it goes back page by page like the browser's Back; on a page opened directly in a new tab it goes to the home; with JavaScript disabled it goes to the home); **Card** (on `/schedario` it closes an open card first, whether opened from a tab or from the address, then the next press goes back; it shows above the dimming and Tab reaches it). Also in the "Back link" bullet of "Look and layout", keep the sentence about the fixed button only if it fits in one short clause; otherwise cut it
- [x] 8.3 Run `npm run format:check` and `npm run lint`: they pass
