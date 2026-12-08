# 0003. Paper cookbook look, Italian interface and diet colours

- **Status**: Accepted
- **Date**: 2026-12-08
- **Change**: add-site-theme

## Context

The site is a personal recipes book that the owner wants to feel like a paper cookbook, pleasant to browse on a phone in the kitchen and on a desktop. The content is in Italian. The app is a PWA that must keep working without a network connection.

## Decision

- **Look**: a paper cookbook: cream background, warm brown text, warm pastel colours, serif headings, a light vintage touch. Phone first, scaling up to desktop.
- **Language and name**: the interface is in Italian; the site is called "Ricettario collaborativo".
- **Diet colours**, the same everywhere on the site: vegan green; vegetarian lighter green with warm yellow; everything else warm red / orange (terracotta). The diet of a dish is thus readable at a glance.
- **No outside resources**: system fonts only, no font, script, image or stylesheet loaded from another site.

## Consequences

- Every page shares one look; the next pages reuse the colours instead of choosing their own.
- The fonts depend on what the device has: the serif look varies slightly between devices.
- A different look or another language later is a new decision (translations are only an idea in `docs/roadmap.md`).
