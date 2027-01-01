# EVERYONE HUB

## Architecture
A static single-page app with hash routing, designed for GitHub Pages. No server-side code or account system is included. All site text is currently English; dates and currency formatting use the browser's locale.

    everyone-hub/
      index.html   shell, navigation, footer
      style.css    themes, glass panels, responsive layout
      script.js    tool registry, reusable renderers, router, local storage
      README.md

Add a tool with one `add()`, `list()` or `info()` call.

The page uses system fonts and does not contact third-party services on initial load. QR and PDF features load pinned libraries from cdnjs only when used. A Content Security Policy limits executable code to the site and that CDN.

## Run locally
    cd everyone-hub
    python3 -m http.server 8000
Open http://localhost:8000. To enable email feedback, set `CONFIG.contactEmail` in script.js (it will be public).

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

## What needs a backend (not included)
- Live AI, translation and AI responses: a secure backend endpoint with provider keys stored as secrets, input validation, rate limiting, and site-restricted CORS. The current prompt builder prepares text for an AI service you choose; it does not call one.
- Public community: authenticated accounts, a database, server-side moderation, reporting, blocking and rate limits. The current discussion board is private to the current browser.
- Email feedback, synced accounts and push reminders require configured services. Contact currently copies the message locally if no email address is configured.

Never put secrets in these frontend files. Browser-side limits are not security.
