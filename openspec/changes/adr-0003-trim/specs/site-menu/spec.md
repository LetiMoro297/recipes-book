## REMOVED Requirements

### Requirement: Menu look
**Reason**: it required system fonts only, nothing from another origin and a drawer readable at 360 pixels, which are the removed ADR 0003 decisions. The rest is re-stated as "Menu appearance": OpenSpec cannot drop a scenario from a modified requirement, so the requirement is renamed.
**Migration**: "Menu appearance".

## ADDED Requirements

### Requirement: Menu appearance
The button and the drawer SHALL follow the paper cookbook look of ADR 0003: the custom properties of `src/app.css`, no image file. On a desktop the drawer is a narrow column at the left edge.

#### Scenario: Look (manual)
- **WHEN** the menu is opened at 1280 pixels wide
- **THEN** the button and the drawer read as part of the paper cookbook; at 1280 px the drawer is a narrow column at the left; manual step in `README.md`
