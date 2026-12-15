## 1. Header

- [ ] 1.1 In `src/routes/+layout.svelte` remove the `div.page` wrapper of the header and move the three-column grid (`auto 1fr auto`, `align-items`, `gap`) to `header`; keep the spacer, the border, the vertical padding and the centred name; update the style comment (design.md, "Drop the content column from the header", "Edge spacing"). The drawer, `SiteMenu.svelte` and `src/app.css` do not change
- [ ] 1.2 Run `npm run test:e2e -- e2e/site-menu.spec.ts e2e/home.spec.ts e2e/site.spec.ts`: the header content assertions still pass

## 2. Docs

- [ ] 2.1 In `README.md`, "Manual steps", "Menu": add the bullet "Button at the screen edge" for the site-menu manual scenario (at 360, 1280 and 1920 px ☰ is at the left edge of the screen and the site name is centred, on a page with the name and on the home)

## 3. Checks

- [ ] 3.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
