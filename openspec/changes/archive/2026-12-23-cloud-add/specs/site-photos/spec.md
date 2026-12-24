# Spec Delta

## MODIFIED Requirements

### Requirement: Photo response
The answer SHALL be HTTP 200 with the bytes of the photo, the `Content-Type` of its real format (`image/jpeg` or `image/webp`) and `X-Content-Type-Options: nosniff`; only the user's browser may keep it, and never without revalidation (`Cache-Control: private, no-cache`), because a photo can be replaced under the same name and the site is closed.

#### Scenario: Content types
- **WHEN** a photo of the first load (WebP) and one added from the site (JPEG) are requested over HTTP
- **THEN** the answers have `Content-Type: image/webp` and `image/jpeg`, both with `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-cache`
