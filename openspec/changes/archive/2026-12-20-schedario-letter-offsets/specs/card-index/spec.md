## ADDED Requirements

### Requirement: Divider tab position
The tab of each divider SHALL be shifted horizontally by a fraction of the travel (the divider's width minus the tab's width) equal to the letter's index in `A`–`Z` divided by 25: `A` flush with the left edge, `Z` flush with the right edge, and the same distance between the tabs of consecutive letters. The travel SHALL come from the layout, with no fixed maximum shift.

#### Scenario: Fraction of each letter
- **WHEN** `/schedario` is requested
- **THEN** the divider `A` carries the fraction 0, `B` 1/25, `N` 13/25 and `Z` 1, and every fraction is the previous one plus 1/25

#### Scenario: Other letter
- **WHEN** the helper that gives the fraction receives a character not in `A`–`Z`
- **THEN** it returns 0 (tab at the left edge)

#### Scenario: Tabs spread across the divider (manual)
- **WHEN** `/schedario` is opened at 360 and at 1280 pixels wide
- **THEN** the tab of `A` touches the left end of its divider's line and the tab of `Z` its right end, the tabs in between go from left to right with equal steps, and no tab leaves the divider or makes the page scroll sideways; manual step in `README.md`

#### Scenario: Follows the width (manual)
- **WHEN** the window is resized from 1280 to 360 pixels while `/schedario` is open
- **THEN** `A` stays at the left end and `Z` at the right end, with equal steps between, with no reload
