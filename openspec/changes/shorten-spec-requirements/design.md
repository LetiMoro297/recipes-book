## Context

`openspec validate --all --strict` reports, for 57 requirements of 20 specs, "Requirement text is very long (>500 characters)". The validator measures the requirement body: every non-blank line before the first `####` header, trimmed and joined; tables and bullet lists count. Each requirement also needs `SHALL` or `MUST` and at least one scenario.

## Decisions

### Remove and add, not modify

OpenSpec refuses a `MODIFIED` block that leaves out a scenario of the current requirement ("MODIFIED … omits scenario(s) the current spec still has"), and a name cannot be in `REMOVED` and `ADDED` of the same spec. So a long requirement cannot be shortened in place and have its scenarios spread over the new pieces. Instead, per long requirement:

- the old requirement is in `REMOVED`;
- its content is in `ADDED`, as one **core** requirement (the main rule) and one requirement per other rule, each with the old scenarios that check it. The core has a new name, close to the old one;
- every old scenario is under exactly one new requirement, except three that check two (see "Scenarios").

Four requirements that are short but quote a removed name are `MODIFIED` with only the reference changed, scenarios included: `card-index` "Filing and order", `content-files` "Templates" and "Recipe optional fields", `recipe-page` "Ingredient groups".

After the sync the main specs list the untouched requirements first, in their order, then the added ones: pieces of one old requirement together, in the old order. This reordering is the price of the remove-and-add method and changes no content.

### How the text was split

- Each piece states one behaviour and is under 500 characters (about 300–480).
- Sentences were moved as they are. The only edits to the wording are these, none of which changes a rule:
  - `SHALL` added where the sentence moved alone and had no normative verb (for example "The icons SHALL be fully opaque…"); a pronoun or an implied subject replaced by the noun ("They" → "The icons") or by the page or file it speaks about ("on the ingredient page").
  - Tables: `content-files` "Content layout" lists the templates in the sentence of "Content folders and files" instead of a table row; "Ingredient file" has one table for the required fields and two requirements for the optional ones; `cookbook-home` "Box drawing" has two geometry tables; `recipe-schema` has one table per group of tables; `site-labels` lists diet, cost, allergens and months in separate requirements.
  - Cross-references to a removed name now name the new requirement:

| In | Old reference | New reference |
|---|---|---|
| `back-button` | "Closes the open card" | "Back button closes the open card" |
| `back-button` | `card-index`, "Opening and closing the card" | "Card closing by click outside or Escape" |
| `card-index` | "Card animation" | "Card opening animation" and "Card closing animation" |
| `card-index` | "Opening and closing the card" | "Card opening", "Card closing by click outside or Escape" and "Card closing by Back" |
| `card-index` | "Recipe index key" | "Recipe index key and title" and "Recipe index letter" |
| `card-index`, `cookbook-home` | "Box drawing" | "Box drawing layers" |
| `content-files` | "Recipe index key", "Ingredient file" | "Recipe index key and title"; "Ingredient file required fields", "Ingredient optional fields" and "Ingredient origin and allergens" |
| `content-import` | "Recipe index key", "YAML and field checks" | "Recipe index key and title", "YAML parsing and field checks" |
| `cookbook-home` | "Card index appearance" (the box colours), "Opening the box" (the zoom) | "Card index box colours", "Box zoom" |
| `recipe-page` | "Ingredients" (quantity and unit format) | "Quantity format" and "Unit singular and plural"; "Ingredient lines" in "Ingredient groups" |
| `site-menu` | "Site header and identity" | "Site header" |

### Scenarios

- No old scenario is dropped or reworded, apart from the references above. Titles are unchanged.
- Three scenarios check two requirements and appear under both: `cookbook-home` "Open and land (manual)" (lid animation, zoom) and "Placeholders mark the geometry (manual)" (geometry of the box, silhouette); `site-menu` "On every page" (button, drawer content).
- 11 scenarios are new, for a moved rule that no old scenario checked. They state behaviour that already exists, no new rule:
  - `app-runtime`: "Failing migration stops the command", "Import errors do not stop the command", "No open command";
  - `back-button`: "Position and size in the component", "Back buttons close the card";
  - `card-index`: "Photo on the card";
  - `content-files`: "Origin and allergens";
  - `ingredient-page`: "Order of the links";
  - `project-checks`: "Initial suite";
  - `recipe-schema`: "Id format not validated";
  - `site-labels`: "Allergen texts".
  None is manual, so none needs a README step. Whether an existing test covers each is checked by task 2.4; this change adds no test.

### No information lost: how it was checked

Planning: for each of the 57 requirements, every sentence was moved into a piece, and a script checked that
1. every old scenario is under at least one new requirement of the same old requirement;
2. every backtick string, double-quoted string and number of the old requirement text is in the text or scenarios of the new pieces, apart from the references of the table above;
3. each new requirement has `SHALL`/`MUST`, a scenario and under 500 characters.

After the sync (simulated in a copy of `openspec/`): `openspec validate --all --strict` gives 24 passed and no issue; every old scenario title is in the new specs; no quoted string or number of the old specs is missing apart from the references above; no requirement quotes a name that no longer exists. Tasks 2.2 and 2.3 repeat this for the Generator.

### ADR 0002 and ADR 0004

The human asked to remove every mention of photos from the accepted ADR 0002; ADR 0004 decides them. After the edit the context of 0002 still gives the owner's needs, the decision keeps its two bullets (YAML files in git, written by hand and checked by the import) and the consequences keep three bullets.

ADR 0004 pointed to 0002 for the old state, and 0002 no longer says it. The human asked for two edits to 0004, nothing else: its context keeps the sentence "Photos were the only data without a backup: they sat in a git-ignored folder, and losing it meant losing them for good" without the link to ADR 0002, and the consequence "Replaces the photos point of ADR 0002; the rest of ADR 0002 … stays in force." is removed. The remaining consequences stay and 0004 no longer mentions 0002.

## Mapping old → new

Each row is one old requirement (its length in characters). New requirements are listed with the numbers of the old scenarios (in the order of the old spec) they carry; "s -" means only new scenarios.

| Capability | Old requirement (chars) | New requirements (original scenario numbers) |
|---|---|---|
| `app-runtime` | Site command (1431) | Site command sequence (s 5,9); Site command data update (s -); Site command browser (s 1,2,3,4); Site command address (s 6); Site command without open (s -); Site command lifetime (s 8); Site command failures (s 7); new scenario: Failing migration stops the command, Import errors do not stop the command, No open command |
| `back-button` | Back button on every page but the home (849) | Back button on pages (s 1); Back button not on the home (s 2); Back button defined once (s 3) |
| `back-button` | Back button look (1014) | Back button appearance (s 1); Back button arrow (s 2); Back button position and size (s -); new scenario: Position and size in the component |
| `back-button` | Back button behaviour (936) | Back button activation (s 4,5,6); Back button previous page (s 1,2); Back button modified clicks (s 3) |
| `back-button` | Closes the open card (828) | Back button closes the open card (s 2,3); Back button inside the card dialog (s 1,4) |
| `card-index` | Card index route (513) | Card index page (s 1,2); Card index text escaping (s 3) |
| `card-index` | Recipe tabs (581) | Recipe tab title (s 1,2,3,4); Tab diet colour (s 5) |
| `card-index` | Opening and closing the card (1149) | Card opening (s 3); Card closing by click outside or Escape (s 4); Card closing by Back (s -); Card opened from the address (s 1,2,5,6); new scenario: Back buttons close the card |
| `card-index` | Card content (1395) | Card parts (s 1,4,5); Card photo (s -); Card ingredients (s 2); Card times, tools and difficulty (s 3); Card course and allergens (s 7); Card link to the recipe (s 6); new scenario: Photo on the card |
| `card-index` | Card look (604) | Card paper look (s 1); Card photo and decoration (s 2) |
| `card-index` | Card animation (1530) | Card opening animation (s 1,4,9); Card closing animation (s 3); Card animation turned round (s 5); Card at rest on arrival (s 2,6); Card page leaving without movement (s 7); Card reduced motion (s 8) |
| `card-index` | Card index appearance (747) | Card index box and scroll (s 3); Card index box colours (s 1,2) |
| `content-files` | Content layout (848) | Content folder layout (s 1); Content folders and files (s 2) |
| `content-files` | List files (740) | List file entries (s 1); Unit plurals in the list file (s 2,3) |
| `content-files` | Ingredient file (898) | Ingredient file required fields (s 2); Ingredient optional fields (s 1); Ingredient origin and allergens (s -); new scenario: Origin and allergens |
| `content-files` | Recipe index key (765) | Recipe index key and title (s 1,2,4); Recipe index letter (s 3); Recipe index title column (s 5) |
| `content-files` | Photos in git (533) | Photo files in git (s 1,2,4,5,6); Photo column (s 3) |
| `content-import` | All errors reported at once (754) | All errors reported together (s 2); Error output format (s 1) |
| `content-import` | Files of the content folders (521) | Entries of the content folders (s 1,2,3); Content folder must exist (s 4) |
| `content-import` | YAML and field checks (940) | YAML parsing and field checks (s 1,2,3,5); Type and range checks (s 4); Empty and repeated values (s 7,8,10); Recipe structure checks (s 6,9) |
| `content-import` | References and uniqueness (509) | Reference checks (s 1); Uniqueness checks (s 2,3) |
| `content-import` | Index title checks (1046) | Index title part check (s 1,2,9,10); Index key letter check (s 3,4,5,6); Index key letter message (s 7); One error per wrong index title (s 8) |
| `content-import` | Photo checks (647) | Photo id checks (s 1,2,3); Photo file checks (s 4,5,6,7) |
| `content-import` | All or nothing (774) | All or nothing import (s 1,5,6); Database holds exactly the content (s 2,3,4,7) |
| `content-import` | Data update before start and dev (537) | Data update command (s 1,2,3); Data update before serving (s 4,5) |
| `cookbook-home` | Recipe box link (776) | Recipe box link markup (s 1,2); Recipe box link behaviour and look (s 3,4,5,6) |
| `cookbook-home` | Opening the box (2162) | Box opening click (s 5); Box lid animation (s 4); Box lid timing (s 3); Box zoom (s 4); Box zoom computation (s 2); Box click decision (s 1,7); Box closed on return (s 6) |
| `cookbook-home` | Embroidered home title (620) | Embroidered home title look (s 1,4); Home title thread colours and assets (s 2,3) |
| `cookbook-home` | Box drawing (1908) | Box drawing layers (s 3); Box drawing files (s 1); Box drawing geometry (s 2); Box drawing lid and box geometry (s 4); Box drawing silhouette (s 4) |
| `cookbook-home` | Top view colours (592) | Top view colours from the box (s 1); Top view size (s 2) |
| `dev-environment` | Nothing written outside the repository (605) | Caches and ignored paths (s 1,2,3); No browser downloaded (s 4) |
| `dev-environment` | README documents the project (616) | README contents (s 1,2,4,5); README hooks and manual steps (s 3) |
| `ingredient-list` | Ingredient list page (663) | Ingredient list content (s 1,2,3,4); Ingredient list page layout (s 5,6) |
| `ingredient-page` | Ingredient page route (546) | Ingredient page served (s 1,2,3); Ingredient page text escaping (s 4) |
| `ingredient-page` | Category and diet (618) | Category and diet badge (s 1,2,3); Ingredient diet accent (s 4) |
| `ingredient-page` | Season (668) | Season strip (s 1,4,5); Season all year (s 2,3) |
| `ingredient-page` | Recipes using the ingredient (709) | Recipes using the ingredient list (s 1,2,3,5); Recipes using the ingredient order (s -); No recipe uses the ingredient (s 4); new scenario: Order of the links |
| `photo-frame` | Photo layout (557) | Photo frame position (s 2); Photo frame size (s 1,3,4) |
| `pr-template` | Pull request template sections (504) | Pull request template header and sections (s 1,2); Pull request template checklist (s 3,4,5) |
| `project-checks` | End-to-end tests (535) | End-to-end test setup (s 1); End-to-end test coverage (s -); new scenario: Initial suite |
| `pwa-shell` | App icons (764) | App icon drawing (s 3,5); App icon files (s 1,4); Maskable icon safe zone (s 2) |
| `recipe-page` | Recipe page route (578) | Recipe page served (s 1,2,3); Recipe page text escaping (s 4) |
| `recipe-page` | Course and diet (884) | Course and diet badge (s 1,2,3); Recipe diet derivation (s 4); Recipe diet accent (s 5) |
| `recipe-page` | Ingredients (965) | Ingredient lines (s 1,2,8,9); Ingredient line without quantity or unit (s 3,4); Quantity format (s 5); Unit singular and plural (s 6,7) |
| `recipe-page` | Servings control (1280) | Servings control field (s 1,2,6); Servings field input (s 4,5); Servings rescaling (s 3); Servings server rendering (s 7) |
| `recipe-schema` | Extensible lists (632) | Extensible list tables (s 1,2,3); Unit table (s 4); List ids (s -); new scenario: Id format not validated |
| `recipe-schema` | Ingredient seasonality, origin and allergens (910) | Ingredient months (s 1,2,3,4,10); Ingredient origin (s 5,6,7); Ingredient allergens (s 8,9) |
| `recipe-schema` | Recipes (645) | Recipe table (s 1,2,3,4); Recipe classification columns (s 5,6,7) |
| `recipe-schema` | Recipe tools, ingredient lines and steps (1057) | Recipe ordered rows (s 7,8,9,10,11,12); Recipe ingredient line columns (s 2,3,4,6); Recipe ingredient line forms (s 1,5); Recipe without lines or steps (s 13) |
| `site-labels` | Shared Italian labels (1141) | Shared label module (s 1); Diet labels (s 2); Allergen labels (s -); Cost and month labels (s 3); new scenario: Allergen texts |
| `site-layout` | Site header and identity (768) | Site header (s 1,2,3); Site name and manifest identity (s 4) |
| `site-layout` | Back link (1152) | Back link element (s 4); Back link targets (s 1); Back link component (s 3); Back link not elsewhere (s 2) |
| `site-menu` | Menu button and drawer on every page (1662) | Menu button (s 1); Menu drawer content (s 1); Menu button at the screen edge (s 4); Menu and site name in the header (s 2); Menu shared component and texts (s 3) |
| `site-menu` | Opening and closing the menu (920) | Menu opening and closing (s 1); Menu focus (s 2); Menu on the card index (s 3) |
| `site-photos` | Photo route (771) | Photo route paths (s 1,2,4); Photo response (s 3) |
| `site-photos` | Photo not available (508) | Photo not found (s 1,2,3,4); Photo route stays in its folder (s 5,6) |
| `site-urls` | URL scheme (750) | URL paths (s 1); URL builders (s 2,3); URL paths served (s 4,5,6) |

## Risks

- A reader of a main spec now finds long rules cut in several requirements; the names (same prefix) keep them together. Accepted by the human as the method.
- The new scenarios could describe a case no test or manual step covers yet: task 2.4 reports it, it does not add tests.
