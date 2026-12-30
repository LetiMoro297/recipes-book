## ADDED Requirements

### Requirement: Manage the lists flow
The browser tests SHALL, as the owner and at both widths, open "Gestione elenchi" from the menu, move a course, rename an entry and merge a used one into another. Entries and recipe SHALL be their own, so that neither a retry nor another project meets an earlier attempt.

#### Scenario: Move, rename, merge
- **WHEN** the owner presses "Su" on a course of the test, renames a tool of the test, then on the page of a used tool presses "Unisci o elimina", "Annulla", again "Unisci o elimina", chooses the renamed tool and confirms
- **THEN** the course is one place higher; "Annulla" was focused and closed the confirmation with nothing changed; `/gestione` no longer lists the merged tool, and the recipe shows the renamed one

#### Scenario: No horizontal overflow
- **WHEN** `/gestione` and the open confirmation are shown at 360 and at 1280 px
- **THEN** the page is not wider than the viewport
