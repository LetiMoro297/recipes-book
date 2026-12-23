# Spec Delta

## ADDED Requirements

### Requirement: Command suspended
`npm run content:add` SHALL print, in Italian on the standard error, that adding from the terminal is suspended and will return on the site, and SHALL exit with code 1. It SHALL ask nothing and open neither the content folder nor the database.

#### Scenario: Command run
- **WHEN** `npm run content:add` is run with `CONTENT_PATH` set to a valid content and `D1_STATE_PATH` to a folder that does not exist
- **THEN** it exits with code 1 without waiting for input, the message is on the standard error, the content is unchanged and the `D1_STATE_PATH` folder still does not exist

## REMOVED Requirements

### Requirement: Command and entry
**Reason**: The command wrote YAML files, which are no longer the source of truth (ADR 0005).
**Migration**: See "Command suspended"; adding returns on the site with `cloud-add`.

### Requirement: Choose what to add
**Reason**: The command is suspended.
**Migration**: The site asks it at `/aggiungi`.

### Requirement: Questions from the core
**Reason**: The command is suspended.
**Migration**: The questions stay in the core (capability `content-add-core`).

### Requirement: Choosing among the existing options
**Reason**: The command is suspended.
**Migration**: None.

### Requirement: Recipe lists and groups
**Reason**: The command is suspended.
**Migration**: None.

### Requirement: New ingredients after the recipe
**Reason**: The command is suspended.
**Migration**: None.

### Requirement: Errors before writing
**Reason**: The command is suspended.
**Migration**: None.

### Requirement: Summary and confirmation
**Reason**: The command is suspended.
**Migration**: None.

### Requirement: Save and final message
**Reason**: The command is suspended.
**Migration**: None.

### Requirement: One write seam
**Reason**: The command writes nothing at all.
**Migration**: None.

### Requirement: Title casing confirmation
**Reason**: The command is suspended.
**Migration**: The casing rule stays in the core and on the site.
