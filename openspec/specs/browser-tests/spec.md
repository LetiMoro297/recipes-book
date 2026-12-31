# browser-tests Specification

## Purpose
Defines the tests that drive the site in real browsers: engines, widths, sign-in, data, where the browsers live and the flows covered.
## Requirements
### Requirement: Browser test run
`npm run test:browser` SHALL run the tests of `tests/e2e/browser/` in Chromium and in WebKit, each at 360 px and at 1280 px viewport width. A failure in any of the four combinations SHALL make it exit non-zero.

#### Scenario: Four combinations
- **GIVEN** the browsers are installed with `npm run browsers:install`
- **WHEN** `npm run test:browser` is run
- **THEN** every browser test runs once in each of `chromium-360`, `chromium-1280`, `webkit-360` and `webkit-1280`, except those of "Ingredient card flow where there is room", which run in the 1280 projects and are skipped in the 360 ones; the viewport has that width, and it exits 0

#### Scenario: One file
- **WHEN** `npm run test:browser -- tests/e2e/browser/<file>` is run
- **THEN** only that file's tests run, in the combinations of "Four combinations"

### Requirement: Production build with synthetic data
The browser tests SHALL run against the production build on the throw-away end-to-end database, loaded with `tests/fixtures/content/` and its photos, whatever `CONTENT_PATH`, `PHOTOS_PATH` or `.env` say.

#### Scenario: Data of the run
- **WHEN** `npm run test:browser` is run with `CONTENT_PATH` and `PHOTOS_PATH` set to other folders
- **THEN** the tests see the synthetic recipes and photos, and `data/d1` is not created or modified

### Requirement: Ready-made session
The browser tests SHALL sign in by a session put in the database and in the browser's cookie, and SHALL NOT contact Google. A test that ends its session SHALL NOT end the session of another test.

#### Scenario: No Google
- **WHEN** the browser tests run without network access to Google
- **THEN** they pass, and no request leaves for a Google host

### Requirement: Sign-in and menu flow
The browser tests SHALL check the sign-in page of a visitor, the side menu of a signed-in user and signing out.

#### Scenario: Visitor
- **WHEN** a browser with no session opens `/`
- **THEN** it ends on `/accesso`, "Accedi con Google" is shown and there is no ☰

#### Scenario: Open and close the menu
- **WHEN** a signed-in guest clicks ☰ on the home, then ✕; then opens it again and clicks outside the drawer
- **THEN** each time the drawer shows "Ricette", "Ingredienti" and "Esci", with no "Gestione utenti", and then closes

#### Scenario: Owner entry
- **WHEN** the owner opens the menu
- **THEN** it also shows "Gestione utenti"

#### Scenario: Navigate
- **WHEN** the user chooses "Ingredienti" in the menu, and then chooses it again on that page
- **THEN** `/ingredienti` opens, and the second time the drawer closes

#### Scenario: Keyboard
- **WHEN** the focus is on ☰ and Enter is pressed, then Escape
- **THEN** the drawer opens with the focus on ✕, then closes with the focus on ☰

#### Scenario: Sign out
- **WHEN** the user clicks "Esci" and then opens `/`
- **THEN** both end on `/accesso`

### Requirement: Add a recipe flow
The browser tests SHALL add a recipe with a photo and a new ingredient through the wizard, from the home to the new recipe's page, clicking the wizard buttons at both widths. A retry SHALL NOT fail because an earlier attempt on the same database saved the recipe and the ingredient.

#### Scenario: Recipe with a photo
- **WHEN** a user who can add clicks "+ Aggiungi" on the home, chooses a recipe, answers the screens with an existing ingredient, a new ingredient and a step, chooses a photo in the summary and clicks "Salva la ricetta"; "Avanti", "Salta" and "Salva la ricetta" are clicked, not pressed from the keyboard
- **THEN** the new recipe's page opens with its title, both ingredients and the step, and its photo is displayed and served as `image/jpeg`

#### Scenario: Draft gone after saving
- **WHEN** `/aggiungi` is opened after the save
- **THEN** it offers "Una ricetta" and no "Riprendi"

#### Scenario: No horizontal overflow
- **WHEN** the summary is shown with the photo chosen, at 360 and at 1280 px
- **THEN** the page is not wider than the viewport

#### Scenario: Retry after the save
- **GIVEN** an attempt of the test failed after its recipe and new ingredient were saved
- **WHEN** the test is retried on the same database
- **THEN** the recipe title and the new ingredient name differ from those of every earlier attempt and of the other projects, so the wizard asks to create the ingredient again

### Requirement: Recipe card flow
The browser tests SHALL open and close the cards of the card index by tab, address and history.

#### Scenario: Open and close
- **WHEN** on `/schedario` the tab of "Risotto alla zucca" is clicked, then Escape is pressed; then it is opened again and a click is made outside the card
- **THEN** each time the card shows with the address `/schedario#risotto-alla-zucca`, a click inside keeps it open, and it then closes

#### Scenario: History
- **WHEN** a card opened from its tab is left with Back, then Forward is pressed
- **THEN** it closes and then shows again

#### Scenario: Closing leaves no card in history
- **WHEN** `/schedario` is reached from the home, a card is opened, closed with Escape, and Back is pressed
- **THEN** the home shows and no card reopens

#### Scenario: Direct and unknown address
- **WHEN** `/schedario#risotto-alla-zucca` and `/schedario#nope` are opened in new pages
- **THEN** the first shows that card open, the second the box with no card

#### Scenario: Recipe page
- **WHEN** "Vai alla ricetta" is clicked on an open card
- **THEN** `/ricette/risotto-alla-zucca` opens

### Requirement: Ingredient card flow where there is room
At 1280 px the browser tests SHALL check the ingredient card beside a recipe card and beside a recipe page.

#### Scenario: From a recipe card
- **WHEN** with the recipe card open on `/schedario` the ingredient "Zucca" is clicked
- **THEN** its card shows to the right of the recipe card, which does not move, and the address is unchanged

#### Scenario: From a recipe page
- **WHEN** "Zucca" is clicked on the recipe page
- **THEN** its card shows to the right of the page column, and the page does not scroll or change address

#### Scenario: Replace
- **WHEN** another ingredient is clicked with an ingredient card open, and then clicked again
- **THEN** one ingredient card shows, of the second ingredient

#### Scenario: Closing order
- **WHEN** with both cards open on `/schedario` Escape is pressed twice, and again with two clicks on the dimmed area
- **THEN** the first action closes only the ingredient card and the second the recipe card, ending at `/schedario`

#### Scenario: Back with both cards open
- **WHEN** Back is pressed with both cards open, then Forward
- **THEN** both close, then only the recipe card reopens

#### Scenario: Click and Escape on a recipe page
- **WHEN** with an ingredient card open a click is made inside it, then on "+" of the servings; then it is opened again and Escape is pressed
- **THEN** the inside click closes nothing; "+" closes it and raises the servings; Escape closes it

#### Scenario: Full page link
- **WHEN** "Vai all'ingrediente" is clicked and then Back
- **THEN** `/ingredienti/zucca` opens, and Back returns to the recipe with no ingredient card

### Requirement: Ingredient name where there is no room
Where there is no room for an ingredient card, the browser tests SHALL check that an ingredient name opens the ingredient page.

#### Scenario: Narrow screen
- **WHEN** "Zucca" is clicked on a recipe card and on a recipe page at 360 px, and on a recipe page at 1100 px
- **THEN** `/ingredienti/zucca` opens and no ingredient card shows

### Requirement: Retries on GitHub only
In a GitHub Actions run, a failed browser test SHALL be retried up to 2 times. One that passes on a retry SHALL be reported as flaky and SHALL NOT fail the run. Elsewhere, and in `test:e2e` everywhere, no test SHALL be retried. Test timeouts SHALL NOT change.

#### Scenario: Passes on retry
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a browser test fails once and passes on the retry
- **THEN** the summary counts it as flaky and `npm run test:browser` exits 0

#### Scenario: Always fails
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a browser test fails every time
- **THEN** it runs 3 times, is reported as failed and `npm run test:browser` exits non-zero

#### Scenario: Local run
- **GIVEN** `GITHUB_ACTIONS` is not set
- **WHEN** a browser test fails
- **THEN** it runs once and no trace is recorded

#### Scenario: End-to-end tests
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a test of `npm run test:e2e` fails
- **THEN** it runs once and no trace is recorded

### Requirement: Trace of every failed attempt
In a GitHub Actions run, the browser tests SHALL keep a trace of every failed attempt, the first one included, also when a later attempt passes. An attempt that passes SHALL leave no trace.

#### Scenario: Flaky test
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a browser test fails once and passes on the retry
- **THEN** `test-results/` holds one `trace.zip` for that test, of the failed attempt

#### Scenario: Three failures
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a browser test fails every time
- **THEN** `test-results/` holds three `trace.zip` for that test

### Requirement: Edit a recipe flow
The browser tests SHALL edit a recipe from its page, clicking the buttons at both widths, on a recipe of their own, so that neither a retry nor another project meets the changes of an earlier attempt.

#### Scenario: Answers and photo
- **WHEN** an editor clicks "Modifica" on the page of a recipe without a photo, changes the title and a line's quantity through their screens, chooses a photo and clicks "Salva le modifiche"
- **THEN** the same address shows the new title, the new quantity and the photo, served as `image/jpeg`

#### Scenario: Photo removed
- **WHEN** the editor opens the edit again, presses "Togli" on the current photo and saves
- **THEN** the recipe page shows no photo

#### Scenario: Concurrent save
- **WHEN** the edit is open in two pages, the first saves a title and then the second saves another
- **THEN** the second page shows the warning and stays on the summary; after "Annulla" and its confirmation the recipe page shows the first title

#### Scenario: No horizontal overflow
- **WHEN** the edit summary is shown with the current photo, at 360 and at 1280 px
- **THEN** the page is not wider than the viewport

### Requirement: Edit an ingredient flow
The browser tests SHALL edit an ingredient from its page, clicking the buttons at both widths, on an ingredient of their own, so that neither a retry nor another project meets the changes of an earlier attempt.

#### Scenario: Answer and photo
- **WHEN** an editor clicks "Modifica" on the page of an ingredient without a photo, changes its name through its screen, chooses a photo and clicks "Salva le modifiche"
- **THEN** the same address shows the new name and the photo, served as `image/jpeg`

### Requirement: Delete a recipe flow
The browser tests SHALL delete a recipe from its page as the owner, at both widths: open the confirmation, close it with "Annulla", open it again and confirm, ending on the schedario. The recipe SHALL be their own, so that neither a retry nor another project meets an earlier attempt.

#### Scenario: Confirmed after a cancel
- **WHEN** the flow runs on its recipe
- **THEN** after "Annulla" the recipe page is still there, and after "Sì, elimina la ricetta" the schedario opens and the recipe's address answers HTTP 404

### Requirement: Delete and restore an ingredient flow
The browser tests SHALL, as the owner and at both widths, delete an ingredient used by a recipe, see the recipe incomplete and restore the ingredient by adding it again. Ingredient and recipe SHALL be their own, so that neither a retry nor another project meets an earlier attempt.

#### Scenario: Deleted and restored
- **WHEN** the owner presses "Elimina" on the ingredient page, confirms after reading the warning, opens the recipe, follows the missing name, and then adds the ingredient again with the wizard
- **THEN** the list opens without it; the recipe shows the warning and the triangles and its schedario card is light red; the name leads to "Ingrediente mancante!"; after the addition warning, triangles and red are gone

### Requirement: Manage the lists flow
The browser tests SHALL, as the owner and at both widths, open "Gestione elenchi" from the menu, move a course, rename an entry and merge a used one into another. Entries and recipe SHALL be their own, so that neither a retry nor another project meets an earlier attempt.

#### Scenario: Move, rename, merge
- **WHEN** the owner presses "Su" on a course of the test, renames a tool of the test, then on the page of a used tool presses "Unisci o elimina", "Annulla", again "Unisci o elimina", chooses the renamed tool and confirms
- **THEN** the course is one place higher; "Annulla" was focused and closed the confirmation with nothing changed; `/gestione` no longer lists the merged tool, and the recipe shows the renamed one

#### Scenario: No horizontal overflow
- **WHEN** `/gestione` and the open confirmation are shown at 360 and at 1280 px
- **THEN** the page is not wider than the viewport

### Requirement: Where the browsers are kept
On a shared device `npm run browsers:install` SHALL download Chromium and WebKit into the git-ignored `.cache/`, and it and `test:browser` SHALL keep browsers and temporary files there, not in the home or system temporary folders. On a dedicated device both SHALL use Playwright's standard locations. Both pass their arguments to Playwright and exit with its exit code.

#### Scenario: Install location
- **WHEN** `npm run browsers:install` is run on a shared device
- **THEN** both browsers are under `.cache/ms-playwright/`, `git status --porcelain` is empty, and nothing is added to the user's Playwright cache or temporary folder; manual step in `docs/manual-steps.md`

#### Scenario: Command environment
- **WHEN** the wrapper of the two scripts runs a command, on a shared and on a dedicated device
- **THEN** on the shared one the command gets `PLAYWRIGHT_BROWSERS_PATH` and `TMPDIR` inside `.cache/`, on the dedicated one those of the caller, and in both its arguments and exit code pass through

#### Scenario: Browsers missing
- **WHEN** `npm run test:browser` is run with no browser installed
- **THEN** it exits non-zero saying to install them, and downloads nothing; manual step in `docs/manual-steps.md`

