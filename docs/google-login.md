# Sign-in with Google

People enter the site with their Google account, so the site needs a Google OAuth client. It is free and needs no
payment card. Why access works this way: [ADR 0006](adr/0006-access-by-invitation-with-google-accounts.md).

## Create the client

1. Open <https://console.cloud.google.com/auth/clients> with your Google account and create a project, for example "Ricettario". If a page offers a trial or asks for billing, skip it.
2. If asked to configure Google Auth first: app name "Ricettario collaborativo", your email as support and contact address, audience **External**. Add no logo and no scopes.
3. Create a client: type **Web application**, authorized redirect URI `http://localhost:3000/accesso/google`, exactly. Leave the JavaScript origins empty.
4. Copy the client ID and the client secret at once: Google shows the secret only at creation. If lost, add a new one on the client's page.

The app can stay in "Testing": [Google says](https://support.google.com/cloud/answer/15549945?hl=en) that apps
asking only for name, email and profile need no list of test users.

## Configure the site

1. In the project folder copy `.env.example` to `.env` and fill in the ID, the secret and your Google email (`OWNER_EMAIL`): that account manages the site. Never commit `.env`, and do not paste the secret in a chat.
2. Start the site and open `http://localhost:3000`, not `127.0.0.1`: the address must match the registered one. A new address can take from 5 minutes to a few hours to work.

Turn on two-step verification for the owner's Google account: who controls it controls the site.

## Online

The published site uses the same client, with its own redirect address added, and reads the three values from
GitHub secrets instead of `.env`: [Publishing online](manual-steps.md#publishing-online), steps 6 and 7.
The [staging site](manual-steps.md#staging-site) needs its own redirect address too.
After changing a secret, re-run the "Deploy" and "Staging" workflows. **Re-running a "Staging" run started by
hand deletes the staging data**: see [Staging site](manual-steps.md#staging-site).

## If something does not work

- **"L'accesso non è ancora configurato."**: one of the three values is missing. Restart the site after changing `.env`.
- **Google shows `redirect_uri_mismatch`**: the address in the browser is not the registered one (step 3), or it is too new.
- **"Accesso non riuscito. Riprova."**: the sign-in took more than 10 minutes, was cancelled, or the client secret is wrong.
- **"Per entrare serve un invito…"** for the owner: `OWNER_EMAIL` is not the email of the Google account used.
