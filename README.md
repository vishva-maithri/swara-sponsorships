# swara-sponsorships
Swara 2027 sponsorship collection

## Deploy to Netlify

1. Import this GitHub repository on Netlify and select the main branch. Leave the base directory empty. The included netlify.toml sets the build command to `npm run build` and publishes `dist`.
2. Add `COMMITTEE_PASSWORD` as a secret environment variable available to Functions in production. Use a unique random password of at least 24 alphanumeric characters. Keep it out of Git and deploy previews. Deploy again after changing it.
3. Submit a sample placement at the production URL. Open `/committee/`, sign in with the password and verify the entry and CSV before sharing the site.

## How it works

Requests go through /api/requests to the site-level Netlify Blobs store named swara-2027, one JSON record per request ID. Keep the same Netlify project to retain access across deployments. The first saved request for each cover or the centre spread occupies that placement until the entry is removed. Full and half pages are unlimited. Requests do not send email.

The password-protected register at /committee/ shows the newest entries first. Refresh or download Excel or CSV to fetch the latest entries. Downloads include all 22 fields and are generated in the browser. Keep copies private. The only application secret required is COMMITTEE_PASSWORD.

For local testing use Node 22, set COMMITTEE_PASSWORD in .env and run npm install, npm run build and npx netlify-cli dev --dir dist --port 8888 --offline. Local data is separate. Uploading dist alone omits the API.

## Cancellations

Sign in at /committee/ and select Delete beside the request. Check the business, placement and reference before confirming. Deletion is permanent. Previously downloaded spreadsheets stay unchanged. The last cancellation for a limited placement reopens it. Existing visitor tabs update on focus or during the next availability check (45 seconds). A cleared limited slot holds only a vacancy flag so stale requests cannot clear a replacement booking.
