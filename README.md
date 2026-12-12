# Oasis19 site files
Files in `community/` are deployed to `/public_html/community/` by cPanel Git Version Control (see `.cpanel.yml`).
Only files that exist in this repo are copied; other site files are left alone.

## d60 roller (added Dec 12, 2026)
- Public page: `site/d60/index.html`, copied by `deploy.sh` to `/public_html/d60/index.html`, live at https://oasis19.com/d60/ (no sign-in, no outside scripts, rolls use `crypto.getRandomValues`).
- The QR code on the page is an inline SVG pointing to https://oasis19.com/d60/ (made with the Python `qrcode` package).
- Castle link: the last block in `community/tables-extras.js` adds a "d60 Dice Roller" card under the Castle banner.
- Rules on the page follow BUGS d60 Quickstart draft 2 (DR 15 to 55, result bands, Edge/Snag, natural 1 and 60 on the kept die).
- To undo: delete `site/d60/`, the d60 block in `deploy.sh` and the last block in `tables-extras.js`, then remove `/public_html/d60/` in cPanel.
