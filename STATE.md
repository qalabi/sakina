# STATE — sakina

Live: https://sakina-7ur.pages.dev (Cloudflare Pages project `sakina`, **Direct Upload**).

## How this site is deployed

There is no Git connection to Cloudflare, and we are not adding one: it is a change to a working project. The official method is a manual upload:

    # المرفوع هو dist/ مش site/  ← اتأكد 2027-01-02
    wrangler pages deploy dist/ --project-name sakina

**`dist/` هو اللي بينتشر، مش `site/`.** `site/` هو المصدر العربي بس؛ `dist/` هو ناتج
`python3 build-langs.py` (العربي في الجذر + 12 مجلد لغة). رفع `site/` بدل `dist/`
**بيشيل 12 صفحة لغة** — يعني حذف صفحات من الموقع الحيّ.

إزاي تعرف أيهما الحيّ قبل أي رفع (بايتات، مش تخمين):

    ls -l dist/index.html site/index.html        # dist 12,993 · site 11,699
    curl -s https://sakina-7ur.pages.dev/ | wc -c # 12,951 ≈ dist
    curl -s -o /dev/null -w '%{http_code}\n' https://sakina-7ur.pages.dev/en/
    # 200 = الحيّ فيه نسخ لغات، يعني dist. لو 404 يبقى الحيّ site.

The Cloudflare API token comes from the vault. Never paste it into a file, a commit or a message.
(2027-01-02: الرفع اتعمل من لوحة Cloudflare مباشرةً — Workers & Pages ← sakina ← Create deployment ←
رفع zip لمجلد `dist/` ← Production ← Save and deploy. نفس الطريقة تنفع لو التوكن مش متاح للشل.)

## Before every upload: snapshot

1. Take a snapshot of the **published** files into `_snapshots/YYYY-MM-DD/` (curl the live URL, not the repo), with `MANIFEST.txt` recording HTTP status, byte size and a short sha256 for each file.
2. Commit it with a message giving the date and what changed.
3. Then upload.

Rolling back must be a checkout of a snapshot commit, never a rewrite of history.

Latest snapshot: `_snapshots/2027-01-02/` (index + 12 لغة + robots + sitemap + 404، بالحجم والبصمة).
Snapshot سابق: `_snapshots/2026-12-24/`.

## 2027-01-02 deploy
- ميتاج تحقق Google Search Console (`google-site-verification`) في `<head>` الجذر وكل نسخة لغوية.
  مصدره `site/index.html`، و`build-langs.py` بينقله لـ`dist/` — فمش بيتشال في البناء الجاي.
- الـcatch-all اتصلح: الحيّ كان بيرجّع **200** لأي مسار (soft 404). بعد النشر `/zzz-nope-123` و`/zzz.png` = **404**.
- الـ12 لغة وrobots وsitemap (24 رابط) اتأكدوا حيّين بعد النشر.

## Note

Files under `site/` are what `wrangler pages deploy site/` publishes. Files at the repository root are the older layout and are **not** what the live site serves.

## 2026-12-26 deploy
Uploaded the Masar footer line + the shared mail block (masar-mail.js v3) via the Cloudflare dashboard (Direct Upload, Production). Snapshot of what was live before the upload is in _snapshots/2026-12-26/ with its MANIFEST. Verified live after the deploy.
