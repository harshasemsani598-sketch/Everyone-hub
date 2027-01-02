# EVERYONE HUB

## Architecture
A static single-page app with hash routing, designed for GitHub Pages. Firebase email/password authentication is optional and requires your Firebase Web App configuration. All site text is currently English; dates and currency formatting use the browser's locale.

    everyone-hub/
      index.html   shell, navigation, footer
      style.css    themes, glass panels, responsive layout
      script.js    tool registry, reusable renderers, router, local storage
      README.md

Add a tool with one `add()`, `list()` or `info()` call.

The page uses system fonts and does not contact third-party services on initial load. QR and PDF features load pinned libraries from cdnjs only when used; the Firebase Auth SDK loads from Google's CDN only on the account page. A Content Security Policy restricts executable code and Firebase Auth connections to the required origins.

## Run locally
    cd everyone-hub
    python3 -m http.server 8000
Open http://localhost:8000. To enable email feedback, set `CONFIG.contactEmail` in script.js (it will be public).

## Enable email/password login
1. Create a Firebase project and register a Web App.
2. In Firebase Console → Authentication → Sign-in method, enable **Email/Password**.
3. In Authentication → Settings → Authorized domains, add `localhost` for local development and your deployed site domain.
4. Copy the Firebase Web App config values into `firebase-config.js`. These Web config values are public client settings; never add a service-account key, Admin SDK credentials, or private key to this website.
5. Deploy the updated files and test account creation, verification email, sign-in, password reset, and sign-out on the deployed domain.

When the config still contains placeholders, the account page explains that sign-in is not configured. No GitHub OAuth/sign-in is included. Accounts use Firebase Auth; notes and preferences remain local to each browser and are not synced.

Firebase Web API keys identify the project but do not replace Firebase Security Rules. Restrict API key usage in Google Cloud Console where applicable, enable only the authentication methods you need, and configure Firebase email templates and abuse protections before public launch. Never commit a Firebase Admin/service-account credential.

## Test checklist
- Search "date", then a nonsense word.
- Calculator: `2+3*4` gives 14; `2*(` shows an error.
- Check score, age, date and budget calculations.
- Add, finish, delete, report and block entries, then reload.
- Check both themes, mobile navigation, keyboard focus and narrow screens.
- Test QR generation and PDF merging in a browser with cdnjs access.
- Open every official link.

## Deploy to GitHub Pages
1. Push these files to the repository's `main` branch.
2. In repository Settings, open Pages.
3. Choose "Deploy from a branch", then `main` and `/ (root)`, and save.
4. Open the address GitHub shows after the deployment completes.

## Custom domain: everyhub.com
The `CNAME` file configures the GitHub Pages deployment to use `everyhub.com`. In the domain registrar's DNS settings, point the apex (`@`) to GitHub Pages with A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Optionally add the matching IPv6 AAAA records from GitHub's Pages documentation. Remove conflicting A/AAAA/parking records. DNS changes can take up to 24 hours to propagate. After GitHub verifies the domain and DNS is active, enable **Enforce HTTPS** in Settings → Pages. Do not enable it before HTTPS is available.

## What needs a backend (not included)
- Live AI, translation and AI responses: a secure backend endpoint with provider keys stored as secrets, input validation, rate limiting, and site-restricted CORS. The current prompt builder prepares text for an AI service you choose; it does not call one.
- Public community: authenticated accounts, a database, server-side moderation, reporting, blocking and rate limits. The current discussion board is private to the current browser.
- Email feedback, synced user data and push reminders require separate configured services. Contact currently copies the message locally if no email address is configured.

Never put secrets in these frontend files. Browser-side limits are not security.
