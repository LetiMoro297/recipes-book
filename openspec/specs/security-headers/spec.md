# security-headers Specification

## Purpose
Defines the security headers of the answers of the site: what pages may load, who may frame them and what address they reveal.
## Requirements
### Requirement: Content security policy
Every page SHALL carry a `Content-Security-Policy` header that allows resources and connections only from the site itself (images also `blob:`), no plugins, no `<base>`, and no inline script or style element except those the site marks with a nonce or hash. Inline `style` attributes SHALL stay allowed. Only on `npm run dev`, `style-src` SHALL also have `'unsafe-inline'` (injected styles) and the policy `worker-src 'self' blob:` (Vite's reload worker).

#### Scenario: Page policy
- **WHEN** on the production build `/accesso` is requested by a visitor, and `/` and an unknown path by a signed-in user
- **THEN** each page's policy has `default-src 'self'`, `script-src 'self'` with a nonce, `style-src 'self'`, `style-src-attr 'unsafe-inline'`, `img-src 'self' blob:`, `object-src 'none'` and `base-uri 'none'`, no `worker-src`, and its inline script carries that nonce

#### Scenario: Dev server
- **WHEN** `/accesso` is requested on `npm run dev`
- **THEN** the policy's `style-src` has `'self'` and `'unsafe-inline'`, it has `worker-src 'self' blob:`, and `script-src` has `'self'` with a nonce and no `'unsafe-inline'`

#### Scenario: Nonce per answer
- **WHEN** the same page is requested twice
- **THEN** the two policies have different nonces

### Requirement: The policy breaks nothing
Under the policy every page SHALL keep working as before: no script, style or image of the site is blocked, on the production build and on `npm run dev`.

#### Scenario: Browsing
- **WHEN** the browser tests open and use the pages
- **THEN** the browser reports no policy violation

#### Scenario: Sign-in still leaves for Google
- **WHEN** a visitor submits the sign-in form on a configured site
- **THEN** the answer redirects to `accounts.google.com` and the policy of `/accesso` has no `form-action`

### Requirement: No framing
No site SHALL be able to frame an answer that goes through the site's hook, redirects of data requests included: each carries a `Content-Security-Policy` with `frame-ancestors 'none'`. Excluded: SvelteKit's answers before the hook (trailing-slash 308, cross-site form 403, reserved query parameter 400); `error.html` when the site's code fails; 304s, which carry no content (the browser keeps the stored answer's headers).

#### Scenario: Pages and other answers
- **WHEN** a signed-in user requests `/schedario` and a photo, and a visitor requests `/schedario`
- **THEN** all three answers, the redirect included, have `frame-ancestors 'none'` in their policy

#### Scenario: Redirected data request
- **WHEN** a visitor requests `/schedario/__data.json`
- **THEN** the answer still tells the client to go to `/accesso`, and has `frame-ancestors 'none'` in its policy

### Requirement: Referrer policy
Every answer that goes through the site's hook, redirects of data requests included, SHALL carry `Referrer-Policy: same-origin`, so that no address of the site, invite tokens included, reaches another one. The exclusions of "No framing" apply here too: pre-hook answers, `error.html` on failure, 304s.

#### Scenario: Headers
- **WHEN** `/accesso`, an invite link, a signed-in page, a photo and a visitor's redirect are requested
- **THEN** each answer has `Referrer-Policy: same-origin`

#### Scenario: Redirected data request
- **WHEN** a visitor requests `/schedario/__data.json`
- **THEN** the answer still tells the client to go to `/accesso`, and has `Referrer-Policy: same-origin`

#### Scenario: Forms still accepted
- **WHEN** a form of the site is submitted from a browser
- **THEN** it is accepted as before (its `Origin` is the site's, not `null`)

