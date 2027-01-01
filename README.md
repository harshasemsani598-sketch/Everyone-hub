# EVERYONE HUB

## Architecture
A static single-page app with hash routing, so it works on GitHub Pages.

    everyone-hub/
      index.html   shell, navigation, footer
      style.css    themes, glass panels, responsive layout
      script.js    tool registry, reusable renderers, router, local storage
      README.md

Add a tool with one `add()`, `list()` or `info()` call.

## Run locally
    cd everyone-hub
    python3 -m http.server 8000
Open http://localhost:8000. To enable email feedback, set `CONFIG.contactEmail` in script.js (it will be public).

## Test checklist
- Search "date", then a nonsense word.
- Calculator: `2+3*4` gives 14; `2*(` shows an error.
- Merge two PDFs and scan a generated QR code.
- Add, finish, delete, report and block entries, then reload.
- Check both themes, a phone width, and keyboard-only use.
- Open every official link.

## Deploy to GitHub Pages
1. Create a public repository and upload these files to its root.
2. Go to Settings, then Pages.
3. Choose "Deploy from a branch", then `main` and `/ (root)`, and save.
4. Open the address GitHub shows.

## What needs a backend (not included)
- Live AI: an Express endpoint that keeps the API key in an environment variable, validates input, limits request rates and restricts CORS to your site.
- Public community: authentication, a database, server-side moderation, reports, blocks and rate limits.
- Synced accounts and push reminders.

Never put secrets in these frontend files. Browser-side limits are not security.
