# swara-sponsorships
Swara 2027 sponsorship collection

## Deploy to Netlify

1. Import this GitHub repository on Netlify and select the main branch. Leave the base directory empty. The included netlify.toml sets the build command to `npm run build` and publishes `dist`.
2. Add `COMMITTEE_PASSWORD` as a secret environment variable available to Functions in production. Use a unique random password of at least 24 alphanumeric characters. Keep it out of Git and deploy previews. Deploy again after changing it.
3. Submit a sample placement at the production URL. Open `/committee/`, sign in with the password and verify the entry and CSV before sharing the site.

## How it works

The React site uses app/options.ts for placements and AUD prices. The Netlify Function at /api/requests saves new requests to the swara-2027 Netlify Blobs store. The committee register is disabled without the password. Previous records from the original site are separate. Requests do not reserve inventory or send email automatically.

Use Node 22, npm install and npm run build for the frontend. For full local testing use Netlify CLI with netlify dev and a local test password. A static upload of dist alone will omit the API.
