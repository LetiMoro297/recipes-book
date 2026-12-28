## MODIFIED Requirements

### Requirement: Photo response
The answer SHALL be HTTP 200 with the bytes of the photo (304 when unchanged, see "Photo revalidation"), the `Content-Type` of its real format (`image/jpeg` or `image/webp`) and `X-Content-Type-Options: nosniff`; only the user's browser may keep it, and never without revalidation (`Cache-Control: private, no-cache`), because a photo can be replaced under the same name and the site is closed.

#### Scenario: Content types
- **WHEN** a photo of the first load (WebP) and one added from the site (JPEG) are requested over HTTP
- **THEN** the answers have `Content-Type: image/webp` and `image/jpeg`, both with `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-cache`

## ADDED Requirements

### Requirement: Photo revalidation
A photo answer SHALL carry an `ETag` that depends only on the bytes of the photo. A request whose `If-None-Match` names the current one, also in its weak form (`W/"…"`), SHALL get HTTP 304 without a body, with that `ETag` and `Cache-Control: private, no-cache`.

#### Scenario: Unchanged photo
- **WHEN** a signed-in user requests a photo, then requests it again with `If-None-Match` set to the `ETag` received, as is or prefixed by `W/`
- **THEN** each second answer is HTTP 304 with an empty body, the same `ETag` and `Cache-Control: private, no-cache`

#### Scenario: Replaced photo
- **WHEN** the stored photo of an id is replaced by other bytes and it is requested with the former `ETag` in `If-None-Match`
- **THEN** the answer is HTTP 200 with the new bytes and a different `ETag`

#### Scenario: Visitor with a valid ETag
- **WHEN** a visitor requests a photo with its current `ETag` in `If-None-Match`
- **THEN** the answer is the HTTP 303 to `/accesso`, not 304
