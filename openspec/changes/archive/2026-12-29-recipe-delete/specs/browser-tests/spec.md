## ADDED Requirements

### Requirement: Delete a recipe flow
The browser tests SHALL delete a recipe from its page as the owner, at both widths: open the confirmation, close it with "Annulla", open it again and confirm, ending on the schedario. The recipe SHALL be their own, so that neither a retry nor another project meets an earlier attempt.

#### Scenario: Confirmed after a cancel
- **WHEN** the flow runs on its recipe
- **THEN** after "Annulla" the recipe page is still there, and after "Sì, elimina la ricetta" the schedario opens and the recipe's address answers HTTP 404
