## REMOVED Requirements

### Requirement: Provisional home
**Reason**: The provisional lists are replaced by the cookbook home: the embroidered title and the recipe box leading to the card index.
**Migration**: The recipes are reached through the box and the card index (capabilities `cookbook-home` and `card-index`). The ingredient list moves to `/ingredienti` in the change `side-drawer`.

### Requirement: Alphabetical order
**Reason**: The home no longer lists anything. The card index has its own order (`card-index`, "Filing and order").
**Migration**: `byName` (`src/lib/sort.ts`) stays, with its unit tests; the ingredient list of `side-drawer` specifies its own order.
