# home-page Specification

## Purpose
Defines the provisional home page of the site, which lists the imported recipes and ingredients in alphabetical order, until the cookbook page replaces it.
## Requirements

### Requirement: Provisional home
The home page (`/`) SHALL show two sections, in this order: "Ricette" and "Ingredienti". Each lists every recipe (its title) respectively every ingredient (its name) of the database as a link to `/ricette/<id>` respectively `/ingredienti/<id>` (the URLs of the `site-urls` capability). The data comes from the database filled by the content import, read on every request. A section without items SHALL show, instead of the list, the message "Nessuna ricetta." respectively "Nessun ingrediente.". The page is provisional: a later change replaces it with the cookbook page.

#### Scenario: Both lists
- **WHEN** the database holds the recipes `pasta-aglio-olio` ("Pasta aglio e olio") and `torta` ("Torta") and the ingredients `aglio` ("Aglio") and `olio` ("Olio"), and `GET /` is requested over HTTP
- **THEN** the HTML has the sections "Ricette" then "Ingredienti", the first with links to `/ricette/pasta-aglio-olio` and `/ricette/torta` showing the titles, the second with links to `/ingredienti/aglio` and `/ingredienti/olio` showing the names

#### Scenario: Empty sections
- **WHEN** the database holds no recipe and no ingredient, and `GET /` is requested
- **THEN** the answer is HTTP 200 and the sections show "Nessuna ricetta." and "Nessun ingrediente." and no link to `/ricette/` or `/ingredienti/`

#### Scenario: One section empty
- **WHEN** the database holds ingredients but no recipe
- **THEN** "Ricette" shows "Nessuna ricetta." and "Ingredienti" shows its list

#### Scenario: Reflects the database
- **WHEN** the content import changes the database while the server runs and `GET /` is requested again
- **THEN** the page shows the new content without restarting the server

#### Scenario: Names are text
- **WHEN** a recipe is titled `Pane & <burro>`
- **THEN** the page shows the title literally and the HTML contains it escaped (`&amp;`, `&lt;`), not as markup

### Requirement: Alphabetical order
Each list SHALL be sorted by title (respectively name) in Italian alphabetical order, ignoring case; accents sort with their base letter. Items that compare equal are ordered by id.

#### Scenario: Case and accents
- **WHEN** the ingredients are named "Zucca", "banana", "Aglio" and "àcini"
- **THEN** the list shows "àcini", "Aglio", "banana", "Zucca"

#### Scenario: Same name differing in case only
- **WHEN** two items compare equal ignoring case (the database accepts only distinct names, so this is checked on the sort function) with ids `b` and `a`
- **THEN** the item with id `a` comes first
