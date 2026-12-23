# swara-sponsorships
Swara 2027 sponsorship collection

## Deploy to Netlify

1. Import this GitHub repository on Netlify and select the main branch. Leave the base directory empty. The included netlify.toml sets the build command to `npm run build` and publishes `dist`.
2. Add `COMMITTEE_PASSWORD` as a secret environment variable available to Functions in production. Use a unique random password of at least 24 alphanumeric characters. Keep it out of Git and deploy previews. Deploy again after changing it.
3. Submit a sample placement at the production URL. Open `/committee/`, sign in with the password and verify the entry and CSV before sharing the site.

## How it works

Requests go through /api/requests to the site-level Netlify Blobs store named swara-2027, one JSON record per request ID. Keep the same Netlify project to retain access across deployments. The first saved request for each cover or the centre spread occupies that placement until the entry is removed. Full and half pages are unlimited. Requests do not send email.

The password-protected register at /committee/ shows the newest entries first. Refresh or download Excel or CSV to fetch the latest entries. Downloads include all 22 fields and are generated in the browser. Keep copies private. The committee password is separate from sponsor sign-in.

For local testing use Node 22, set COMMITTEE_PASSWORD in .env and run npm install, npm run build and npx netlify-cli dev --dir dist --port 8888 --offline. Local data is separate. Uploading dist alone omits the API.

## Cancellations

Sign in at /committee/ and select Delete beside the request. Check the business, placement and reference before confirming. Deletion is permanent. Previously downloaded spreadsheets stay unchanged. The last cancellation for a limited placement reopens it. Existing visitor tabs update on focus or during the next availability check (45 seconds). A cleared limited slot holds only a vacancy flag so stale requests cannot clear a replacement booking.

## Sponsor sign-in

Before deploying this branch, create a Google Auth Platform OAuth client of type Web application. Configure branding and audience for external sponsors. While testing, add test accounts. Register the exact HTTPS origin of the production site plus http://localhost and http://localhost:8888 under Authorized JavaScript origins. For a preview, add its exact origin too. No redirect URI or client secret is used.

Set GOOGLE_CLIENT_ID to the public Web client ID in Netlify Functions and locally in .env. Keep COMMITTEE_PASSWORD private. Run npm install, npm run build and npx netlify-cli dev --port 8888 locally. If the ID is missing, new requests are blocked. Public previews and committee access remain separate.

Continue opens a Google sign-in step. Google verifies the account and the function validates its ID token before returning the contact profile and again before saving. The email comes from the token. Name and billing email are editable. The token stays in memory and is never saved to the register. The function has a Netlify rate limit of 30 requests per IP and domain per minute across availability, sign-in, submissions and committee actions. Check Netlify deploy logs for rate-limit configuration warnings.

Test sign-in, account switching, expired tokens, sold-out placements and a sample submission before launch. Make the Google app available to the intended audience before sharing publicly.
