# A Proposal, Built With Code

A single-page, static proposal website. No backend, no build step — just
open `index.html` or deploy the folder as-is to GitHub Pages.

## 1. Replace the placeholders

| What | Where | Look for |
|---|---|---|
| Her name | `index.html` (title tag, meta description) and `script.js` (`CONFIG.loveLetter`) | `[HER_NAME]` |
| Your name | `index.html` (`#letter-signoff`) | `[YOUR_NAME]` |
| The date you got together | `script.js` → `CONFIG.relationshipStartDate` | `[ANNIVERSARY_DATE]` |
| The love letter text | `script.js` → `CONFIG.loveLetter` | — |
| Photos | `assets/images/photo-1.svg` … `photo-6.svg` | Replace each file with a real `.jpg`/`.png` of the same name (or update the `src` in `index.html`) |
| Photo captions | `index.html` → each `<figcaption>` in the gallery section | `[CAPTION_1]` etc. |
| Background music | `assets/music/placeholder-song.mp3` | Replace with any royalty-free MP3, same filename, or update the `<source>` path |

## 2. Set the relationship start date

Open `script.js` and edit the top of the file:

```js
relationshipStartDate: new Date(2022, 1, 14, 18, 30),
// year, monthIndex (0 = January), day, hour, minute
```

The live timer in Section 6 recalculates from this date every second.

## 3. Preview it locally

Any static file server works, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## 4. Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repo, go to **Settings → Pages**.
3. Set the source branch (e.g. `main`) and folder (`/root`).
4. Save — your site will be live at `https://<username>.github.io/<repo>/` within a minute or two.

## Structure

```
index.html          The full page: hero → love notes → gallery → future → letter → timer → proposal
style.css            All styling, organized to match the section order in index.html
script.js            All behavior, organized by section as well
assets/images/       Gallery photos (placeholders included)
assets/music/        Background track (placeholder included)
assets/icons/        SVG icons used throughout (cards, ring, music button, favicon)
```

## Notes

- The site respects `prefers-reduced-motion` — animations quiet down automatically for anyone with that setting enabled.
- Music never autoplays; it only starts after the visitor clicks "Begin," and can be paused anytime with the floating button.
- Everything is vanilla HTML/CSS/JS plus two CDN libraries (AOS for scroll reveals, canvas-confetti for the proposal celebration) — no build tools required.
