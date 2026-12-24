## REMOVED Requirements

### Requirement: Photo hint
**Reason**: the photos are chosen in the summary, so no folder instructions are needed.
**Migration**: "Photo section in the summary"; the `data/photos/` inbox still works for content written by hand.

## ADDED Requirements

### Requirement: Photo section in the summary
The summary SHALL have a section headed "Foto", between the answers and the save form, with one optional file control accepting JPEG, PNG and WebP for the item being added ("Foto della ricetta" or "Foto dell'ingrediente") and, in a recipe, one for each pending new ingredient (`Foto di "<name>"`) in order of first use. It SHALL say that the photo is optional and must be chosen again after a reload. Existing ingredients have no control.

#### Scenario: Recipe with a new ingredient
- **WHEN** the recipe summary is rendered for a draft whose lines use the existing "Farina" and the new "Peperoncino"
- **THEN** under the heading "Foto" there are exactly two file controls, labelled "Foto della ricetta" and `Foto di "Peperoncino"`, each accepting `image/jpeg,image/png,image/webp`, and the page names no `data/photos` folder

#### Scenario: Ingredient alone
- **WHEN** the ingredient summary is rendered
- **THEN** there is exactly one file control, labelled "Foto dell'ingrediente"

### Requirement: Chosen photos kept in memory
A chosen photo SHALL be shown by its file name with a button "Togli" that removes it, and choosing another file SHALL replace it. The choice SHALL survive moving between the screens of the flow and a refused save, and SHALL NOT be written to the browser's storage: a reload or leaving the flow loses it. The photo of a new ingredient that is no longer pending SHALL NOT be sent.

#### Scenario: Kept across screens (checked on the state)
- **WHEN** a photo is chosen for the recipe and one for the pending `peperoncino`, then the draft moves with another title
- **THEN** the wizard state still holds both photos, and the stored slot holds no trace of them

#### Scenario: Ingredient no longer pending
- **WHEN** the only line naming `peperoncino` is removed after its photo was chosen
- **THEN** the photos to send hold only the recipe's

#### Scenario: Discarded after the save
- **WHEN** the save succeeds
- **THEN** the wizard state holds no photo

#### Scenario: Choose, replace, remove (manual)
- **WHEN** a photo is chosen in the summary, "Modifica" is opened and the summary reached again, then another file is chosen, then "Togli" is pressed, then a file is chosen and the page reloaded
- **THEN** the first name is still shown, then the second, then none; after the reload none is shown and the answers are still there; manual step in `docs/manual-steps.md`

#### Scenario: Look and phone (manual)
- **WHEN** the recipe summary with a long file name, two new ingredients and errors is opened at 360 and at 1280 pixels wide
- **THEN** nothing overflows and the controls are easy to tap; manual step in `docs/manual-steps.md`

### Requirement: Photos saved with the content
The save action SHALL accept, with the draft, an optional photo for the item and for each ingredient it creates, and store each as `<photosPath>/<kind>s/<id>.webp`, `<id>` being the id of the saved item. An absent or unselected photo saves the item without one. A photo for anything else, an existing ingredient included, SHALL be ignored. Nothing SHALL be written to the photos inbox.

#### Scenario: Recipe and new ingredient with photos
- **WHEN** a valid recipe draft "Torta al limone" with the new ingredient "Peperoncino" is posted with a 4000×3000 JPEG for each
- **THEN** the answer is 303 to `/ricette/torta-al-limone`, `recipes/torta-al-limone.webp` and `ingredients/peperoncino.webp` are 1200×900 WebP files in the photos folder, `/foto/ricette/torta-al-limone` and `/foto/ingredienti/peperoncino` answer 200, and the inbox is unchanged

#### Scenario: Ingredient alone with a photo
- **WHEN** the ingredient draft "Zenzero" is posted with a PNG
- **THEN** the answer is 303 to `/ingredienti/zenzero` and `ingredients/zenzero.webp` exists in the photos folder

#### Scenario: No photo
- **WHEN** a valid draft is posted with no photo entry, and another with the empty entry a browser sends for an unselected file
- **THEN** both are saved and no photo file is created

#### Scenario: Photo of an existing ingredient
- **WHEN** a recipe draft is posted with a photo for `pomodoro`, an ingredient of the database
- **THEN** the recipe is saved and no photo is created or changed for `pomodoro`

#### Scenario: Second import
- **WHEN** the content is imported again after the save
- **THEN** the bytes of the saved photos are unchanged

### Requirement: Uploaded photos shrunk to fit
An uploaded photo SHALL be shrunk with the rules of "Photo shrinking" and "Photo already shrunk" (capability `content-import`). When the result is over 400 000 bytes it SHALL be encoded again from the uploaded picture with lower quality, then with smaller sides, until it is at most 400 000 bytes: its weight is never an error. The import's own size limit does not change.

#### Scenario: Ordinary photo
- **WHEN** a 4000×3000 JPEG with GPS data and EXIF orientation 6 is uploaded, light enough at quality 80
- **THEN** the stored photo is an upright 900×1200 WebP with no metadata, with the same bytes the import makes from that file

#### Scenario: Heavy photo
- **WHEN** a 1200×900 PNG of random noise, over 400 000 bytes as WebP quality 80, is uploaded
- **THEN** it is saved as a WebP of at most 400 000 bytes with the proportions 4:3 (within one pixel) and no metadata, while the import still refuses the same file

### Requirement: Unreadable photo refused
A photo that is empty but named, corrupted, or not JPEG, PNG or WebP by its content SHALL refuse the whole save with HTTP 422 and one Italian error per such photo, shown with the other errors of the summary: `<label>: il file non è leggibile. Scegli un'immagine JPEG, PNG o WebP.`, `<label>` being the label of its control. Nothing SHALL be written.

#### Scenario: Text named as an image
- **WHEN** a valid recipe draft with the new ingredient "Peperoncino" is posted with a text file `a.jpg` for both photos
- **THEN** the answer is HTTP 422 with the two errors, starting with "Foto della ricetta" and `Foto di "Peperoncino"`, and the content folder, photos folder and database are unchanged

#### Scenario: Other image format
- **WHEN** a GIF or an SVG named `a.png` is uploaded
- **THEN** the answer is HTTP 422 with that error and nothing is written

### Requirement: Upload too large
The summary SHALL refuse to send photos over 100 000 000 bytes in total, with "Le foto pesano troppo: al massimo 100 MB in tutto.". A request whose body the server cannot read SHALL be answered with HTTP 413 and "L'invio non è riuscito: le foto potrebbero pesare troppo (al massimo 100 MB in tutto)."; the summary SHALL show that text also when no valid answer arrives, staying on the page with the answers and the photos kept.

#### Scenario: Total size (checked on the function)
- **WHEN** the size check gets photos of 60 000 000 and 40 000 000 bytes, then of 60 000 000 and 40 000 001
- **THEN** the first is accepted and the second gives the error

#### Scenario: Body refused by the server
- **WHEN** the action gets a request whose body fails while it is read
- **THEN** the answer is HTTP 413 with that Italian error, and nothing is written

#### Scenario: Server stopped (manual)
- **WHEN** the server is stopped and "Salva la ricetta" is pressed with a photo chosen, then the server is started and it is pressed again
- **THEN** the first shows the error on the summary with the photo still chosen, the second saves; manual step in `docs/manual-steps.md`
