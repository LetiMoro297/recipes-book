# 0003. Paper cookbook look, Italian interface and diet colours

- **Status**: Accepted
- **Date**: 2026-12-08, updated 2026-12-10
- **Change**: add-site-theme, updated by card-index

## Context

The site is a personal recipes book that the owner wants to feel like a paper cookbook, pleasant to browse on a phone in the kitchen and on a desktop. The owner looks recipes up the way they would in a paper recipe box: by letter, flipping through cards. The content is in Italian. The app is a PWA that must keep working without a network connection.

## Decision

- **Look**: a paper cookbook: cream background, warm brown text, warm pastel colours, serif headings, a light vintage touch. Phone first, scaling up to desktop.
- **Language and name**: the interface is in Italian; the site is called "Ricettario collaborativo".
- **Diet colours**, the same everywhere on the site: vegan green; vegetarian lighter green with warm yellow; everything else warm red / orange (terracotta). The diet of a dish is thus readable at a glance.
- **No outside resources**: system fonts only, no font, script, image or stylesheet loaded from another site.
- **A box of index cards**: the cookbook is a box of recipe cards, like a paper recipe box, with a divider for every letter A–Z, empty letters included. Each recipe is one card, filed and sorted by its index key.
- **Index title**: the index key of a recipe is its optional index title (a part of the title, e.g. "aglio e olio" in "Pasta aglio e olio") or else its title, so a recipe is found under its characteristic word rather than a generic one like "Pasta". The key must start with a letter A–Z once accents are folded (`À` → `A`); numbers are written in words ("Quattro formaggi"), so there is no "#" divider.
- **Cards coloured by diet**: each card and its tab use the colour of the recipe's diet, so the box shows the diets at a glance.
- **Embroidered title**: the site title looks embroidered, done with a system font and an SVG/CSS stitch effect (no font file).
- **No motion under reduced motion**: when the device asks for reduced motion (`prefers-reduced-motion`), nothing on the site moves.

## Consequences

- Every page shares one look; the next pages reuse the colours instead of choosing their own.
- Every recipe needs an index key starting with a letter: the content import rejects one that does not.
- Every animation needs a still version for reduced motion.
- The fonts depend on what the device has: the serif look varies slightly between devices.
- A different look or another language later is a new decision (translations are only an idea in `docs/roadmap.md`).
