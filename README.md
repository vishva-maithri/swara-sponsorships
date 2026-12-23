# swara-sponsorships
Swara 2027 sponsorship collection

## Deploy to Netlify

1. Import this GitHub repository on Netlify and select the main branch. Leave the base directory empty. The included netlify.toml sets the build command to `npm run build` and publishes `dist`.
2. Add `COMMITTEE_PASSWORD` as a secret environment variable available to Functions in production. Use a unique random password of at least 24 alphanumeric characters. Keep it out of Git and deploy previews. Deploy again after changing it.
3. Submit a sample placement at the production URL. Open `/committee/`, sign in with the password and verify the entry and CSV before sharing the site.

## How it works

The React site uses app/options.ts for placements and AUD prices. The Netlify Function at /api/requests uses Google Sheets when configured. The committee register is disabled without the password. Previous records from the original site are separate. Requests do not reserve inventory or send email automatically.

Use Node 22, npm install and npm run build for the frontend. For full local testing use Netlify CLI with netlify dev and a local test password. A static upload of dist alone will omit the API.

## Connect a private Google Sheet

1. Enable the Google Sheets API in your Google Cloud project. Create a dedicated service account with no project roles. Create a JSON key for it and keep the file outside the repository.
2. Share the prepared spreadsheet with the account's client_email as Editor. Keep general access restricted. For local testing use a separate copy if you want to keep test rows out of the production register.
3. In the project directory run the following with the actual key path and Sheet URL. Keep the URL in quotes.

```sh
npm install
npm run setup:sheets -- "$HOME/Downloads/swara-key.json" "PASTE_SHEET_URL"
npm run build
npx netlify-cli dev --dir dist --port 8888
```

The setup command checks read access and saves GOOGLE_SHEET_ID and GOOGLE_SERVICE_ACCOUNT_BASE64 in .env alongside COMMITTEE_PASSWORD. Base64 is not encryption. Keep both the key and .env private. For production set these three environment variables in the Netlify dashboard for Functions, using a strong production password. Redeploy. Never paste secrets into chat, Git or a client bundle.

Open /committee/ and check for Google Sheets after login. Submit one test request and check the row appears in the Requests tab. Edit Notes and press Refresh register to check the round trip. Keep the tab name and first 22 headers intact. Each record needs a unique Request ID. Changes to the Sheet appear on sign-in or refresh. Treat all submissions and links as untrusted.

With neither Google variable present the app continues using the original Netlify Blobs store. With either set, failures return an error. No automatic copying or merging takes place. Before switching, download an archive of any earlier entries using the old register. Map existing CSV columns by name to the corresponding Sheet headers and preserve IDs if importing. Local submissions go to the real configured sheet even from localhost.
