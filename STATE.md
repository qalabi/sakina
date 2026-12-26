# STATE — sakina

Live: https://sakina-7ur.pages.dev (Cloudflare Pages project `sakina`, **Direct Upload**).

## How this site is deployed

There is no Git connection to Cloudflare, and we are not adding one: it is a change to a working project. The official method is a manual upload:

    wrangler pages deploy site/ --project-name sakina

The Cloudflare API token comes from the vault. Never paste it into a file, a commit or a message.

## Before every upload: snapshot

1. Take a snapshot of the **published** files into `_snapshots/YYYY-MM-DD/` (curl the live URL, not the repo), with `MANIFEST.txt` recording HTTP status, byte size and a short sha256 for each file.
2. Commit it with a message giving the date and what changed.
3. Then upload.

Rolling back must be a checkout of a snapshot commit, never a rewrite of history.

Latest snapshot: `_snapshots/2026-12-24/` (17 files, index.html 11,504 bytes, js/app.js 23,040 bytes).

## Note

Files under `site/` are what `wrangler pages deploy site/` publishes. Files at the repository root are the older layout and are **not** what the live site serves.

## 2026-12-26 deploy
Uploaded the Masar footer line + the shared mail block (masar-mail.js v3) via the Cloudflare dashboard (Direct Upload, Production). Snapshot of what was live before the upload is in _snapshots/2026-12-26/ with its MANIFEST. Verified live after the deploy.
