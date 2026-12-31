# Hollow Meridian — The Ninth Bell

Version 38 • Current playable release. Chapters I–X, Iona's Unwritten Vow Companion Chronicle, and all approved current-game systems and art.

This repository is a complete static web game. There is no server, sign-in, purchase, or build step. No private future chapters, QA fixtures, test saves, or developer archives are included.

## GitHub Pages
1. Open the repository’s Settings → Pages.
2. Use **Deploy from a branch**, branch `main`, folder `/(root)`.
3. Open the Pages URL (HTTPS). All paths, including the Companion Chronicle, work within the repository subdirectory.

## iPhone Home Screen
1. Open the GitHub Pages URL in Safari.
2. Tap **Share**, then **Add to Home Screen** (or find that action in the menu).
3. Tap **Add**. Launch using the new Hollow Meridian icon.

The installed game opens without the usual browser bars in its standalone app window. Internet is required. The current release intentionally does **not** install a service worker or persistent offline cache; this avoids stale campaign files after updates. Do not clear website data or remove the app if you want to preserve your local progress.

## Save data
The game automatically saves in browser storage. Saves belong to the specific site origin/browser storage context and are not stored on GitHub. A new domain, browser, private browsing session, or standalone home-screen context may have a separate save. Your existing hosted game save is not transferred automatically to this new address.

If you are already playing the hosted game, retain that original address and save. Do not assume the new installation has carried your progress across. This export does not include anyone’s personal save, account credentials, or payment details.

## Local developer test
From the repository root:

```sh
python3 -m http.server 8080
```

Open `http://localhost:8080/` in a modern browser. Avoid opening `index.html` using a file URL: browser module and asset requests require a local HTTP server.

## Contents
- `index.html` — current playable campaign
- `chronicle/` — integrated Iona guest-memory route
- `manifest.webmanifest` and `pwa-icons/` — Home Screen installation metadata and icons
- Game modules, films, fonts and visual assets — the current V38 build
- `.nojekyll` — disables unnecessary Pages processing

The game intentionally uses the existing native save key and campaign rules; the PWA package only adds install metadata and assets.
