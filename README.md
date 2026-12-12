# Oasis19 site files
Files in `community/` are deployed to `/public_html/community/` by cPanel Git Version Control (see `.cpanel.yml`).
Only files that exist in this repo are copied; other site files are left alone.

## d60 roller (added Dec 12, 2026)
- Public page: `site/d60/index.html`, copied by `deploy.sh` to `/public_html/d60/index.html`, live at https://oasis19.com/d60/ (no sign-in, no outside scripts, rolls use `crypto.getRandomValues`).
- The QR code on the page is an inline SVG pointing to https://oasis19.com/d60/ (made with the Python `qrcode` package).
- Castle link: the last block in `community/tables-extras.js` adds a "d60 Dice Roller" card under the Castle banner.
- Rules on the page follow BUGS d60 Quickstart draft 2 (DR 15 to 55, result bands, Edge/Snag, natural 1 and 60 on the kept die).
- To undo: delete `site/d60/`, the d60 block in `deploy.sh` and the last block in `tables-extras.js`, then remove `/public_html/d60/` in cPanel.
- Web app (Dec 12): `site/d60/manifest.webmanifest`, `site/d60/sw.js` (offline cache, scope /d60/) and icons in `site/d60/`. The page shows an Install button (Android/Chrome) or Add to Home Screen help (iPhone). Bump `CACHE` in sw.js after changing the page.
- Ready-made characters page (Dec 12): `site/d60/characters/index.html` -> https://oasis19.com/d60/characters/ (six characters in a JSON block at the bottom; source: /mnt/project-files/d60/premade-characters-web.md).
- A Day at the Beach (Dec 12): members-only. The adventure text (HTML) is in Supabase table `public.member_files` (id `day-at-the-beach`; RLS: signed-in members only, anon has no access). The last block of `community/tables-extras.js` shows a card in The Castle with "Open the adventure" (reader + Print or save as PDF). The /d60/ and /d60/characters/ sign-up buttons set `localStorage o19_after_signup=castle`, so the app opens The Castle after sign-in. Source: /mnt/project-files/d60/source/beach.md (PDF in Bob's Drive "d60 roller" folder).
