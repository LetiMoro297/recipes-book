## MODIFIED Requirements

### Requirement: Photo response
The answer SHALL be HTTP 200 with the bytes of the photo, `Content-Type: image/webp` and `X-Content-Type-Options: nosniff`; only the user's browser may keep it, and never without revalidation (`Cache-Control: private, no-cache`), because a photo can be replaced under the same name and the site is closed.

#### Scenario: Content types
- **WHEN** an existing photo is requested over HTTP
- **THEN** the answer has `Content-Type: image/webp`, `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-cache`
