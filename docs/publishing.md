# Publishing

The site online, the staging site, the weekly backup and how to go back.

## Publishing online

Done once, in this order. Every merge into `master` then publishes the site by itself (`.github/workflows/deploy.yml`, run "Deploy"). Everything is on free plans: **if a page asks for a payment card, stop and do not add it**.

Keep the values you copy in a private note until step 7, then delete it. Never put them in a file of the project or in a chat.

1. **Cloudflare account.** Sign up at <https://dash.cloudflare.com/sign-up> (free plan, no payment card) and open the link in the verification email. Then turn on two-step verification: "My Profile" > "Authentication".
2. **Address of the site.** In the dashboard open "Workers & Pages". "Your subdomain" (with "Change") is the middle part of the address: `https://recipes-book.<subdomain>.workers.dev`. If you are asked to choose one first, choose it.
3. **Database.** Open "D1 SQL database" > "Create Database". Name: `recipes-book`, exactly. As location choose Western Europe (no jurisdiction needed). "Create", then copy the database ID shown on its page.
4. **Account ID.** "Workers & Pages" > "Account Details" > copy button next to "Account ID".
5. **API token** (lets GitHub publish for you). Profile icon, top right > "Settings" > "API tokens" > "Create token".
   - Choose the template "Edit Cloudflare Workers".
   - Add one permission: "Account", "D1", "Edit".
   - As account resources include only your account. If zones are asked, choose all zones of that account (you have none).
   - "Continue to summary" > "Create token". Copy it now: it is shown only once.
6. **Google.** On the page of your Google client ([`google-login.md`](google-login.md)) add a second "Authorized redirect URI": `https://recipes-book.<subdomain>.workers.dev/accesso/google`. Keep the local one.
7. **GitHub secrets**, before the first merge. In the repository: "Settings" > "Secrets and variables" > "Actions" > "New repository secret", once for each name:

   | Name                    | Value                                            |
   | ----------------------- | ------------------------------------------------ |
   | `CLOUDFLARE_API_TOKEN`  | the token of step 5                              |
   | `CLOUDFLARE_ACCOUNT_ID` | step 4                                           |
   | `D1_DATABASE_ID`        | step 3                                           |
   | `GOOGLE_CLIENT_ID`      | as in your `.env`                                |
   | `GOOGLE_CLIENT_SECRET`  | as in your `.env`                                |
   | `OWNER_EMAIL`           | your Google email: that account manages the site |

8. **Publish.** Merge the pull request into `master` when CI is green, then open "Actions" > "Deploy" and follow the run. A red step says what is wrong: "Check the settings" names the missing secrets. After fixing a setting: "Re-run jobs" > "Re-run all jobs". The deploy loads no content: a new database starts with no courses, units, categories or tools.
9. **First visit.** Open the address of step 2 and sign in with the owner's account (a new Google address can take a few hours to work). Check: an invite from "Gestione utenti" lets a second Google account in; the site works on a phone.
10. **Free plan limits.** A recipe needs the lists (a course at least), which a new database does not have: do this once they are there. Add a long recipe titled `Prova limiti`: 30 ingredient lines, two of them new ingredients called `Prova uno` and `Prova due`, 10 long steps, and a photo for the recipe and for each new ingredient. It must save and open. Then "Workers & Pages" > `recipes-book` > "Observability": open the `POST` request to `/aggiungi/ricetta/riepilogo` and read `$workers.cpuTimeMs`. It should be under 10, with no error 1102. If it is not, or the save fails, report it.
11. **Remove the test recipe.** "D1 SQL database" > `recipes-book` > "Console". Run these one at a time, in this order, with "Execute":

    ```sql
    DELETE FROM recipe WHERE id = 'prova-limiti';
    ```

    ```sql
    DELETE FROM ingredient WHERE id IN ('prova-uno', 'prova-due');
    ```

    The log keeps its line about the save (`activity`: `add_recipe`, `detail = 'prova-limiti'`), by design.

## Staging site

A second copy of the site with invented data, published from `develop` after the project checks
(`.github/workflows/staging.yml`, run "Staging"). Done once, in this order, after [Publishing online](#publishing-online).

1. **Database.** As in step 3 of "Publishing online", create a second one named `recipes-book-staging`, exactly, and copy its database ID.
2. **GitHub secret.** Add `STAGING_D1_DATABASE_ID` with that ID, as in step 7. The other secrets are reused as they are: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID` (production's: the run refuses to use it), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OWNER_EMAIL`.
3. **Google.** On the page of your Google client add one more "Authorized redirect URI": `https://recipes-book-staging.<subdomain>.workers.dev/accesso/google`. Keep the others.
4. **First run.** Push `develop`, then open "Actions" > "Staging" and follow the run. A red step says what is wrong.
5. **First sign-in.** Open `https://recipes-book-staging.<subdomain>.workers.dev` and sign in with the owner's account: the synthetic recipes are there.
6. **Data is kept.** Add an ingredient from "Aggiungi", then open the run of step 4 > "Re-run jobs" > "Re-run all jobs" (or push `develop` again). When it is green, the ingredient is still there.

**Reset the data.** "Actions" > "Staging" > "Run workflow", on the branch `develop`. It **deletes everything** in the staging database (added content, accounts, sessions, invites, log), loads the synthetic data again and publishes. The button appears only once the workflow is on `master` (after the next release). "Re-run jobs" on a run started by a push does not reset; on a run started by hand it resets again.

The staging database has no backup.

## Backup

Once, after `.github/workflows/backup.yml` reaches `master` (see [Backup](content.md#backup)):

- **First run**: "Actions" > "Backup" > "Run workflow". The run is green and the branch `backup` appears, with `recipes/`, `ingredients/`, the four lists and `photos/` in both formats; a recipe has its `author` and no file has an email. The other branches are unchanged.
- **Second run**: run it again with nothing added: green, with no new commit.

## Going back

**Previous version.** Cloudflare dashboard > "Workers & Pages" > `recipes-book` > "Deployments" > ⋯ of the earlier version > "Rollback". It changes the code only, not the database. The next push to `master` publishes again, so also revert in git. If the release had a migration and the old code fails, restore the database too. [Cloudflare: rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/).

**Database.** D1 Time Travel restores any minute of the last 7 days on the free plan. **It overwrites everything and loses what was added since**; the bookmark it prints undoes it. Cloudflare documents it from the command line, not the dashboard ([Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)):

1. Create a temporary API token with "Account", "D1", "Edit".
2. In a terminal, in the project folder, set it and the account ID, never in a file. `read -rs` keeps the token out of the shell history: paste the value and press Enter. The `--import` turns telemetry off and, only on a shared computer, keeps the files of `cf` inside the repository; plain `npx cf` does neither.

   ```sh
   read -rs CLOUDFLARE_API_TOKEN && export CLOUDFLARE_API_TOKEN
   export CLOUDFLARE_ACCOUNT_ID=<account id>
   node --import ./src/lib/server/db/tools-env.ts node_modules/.bin/cf d1 time-travel restore <database id> --timestamp <ISO time>
   ```

3. Delete the token.

Older than 7 days, there is only the branch `backup` ([Backup](content.md#backup)), which nothing imports.

**Lost phone.** First remove the phone from the Google account, or it can sign in again. Then open "D1 SQL database" > `recipes-book` > "Console" and run:

```sql
DELETE FROM session WHERE user_id = (SELECT id FROM user WHERE email = '<owner email>');
```

Every device of the owner is signed out.
