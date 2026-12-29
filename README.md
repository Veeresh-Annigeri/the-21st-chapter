# The 21st Chapter

A mobile-first birthday journey for Spurthi (“Sinch”), made by Veeresh. The site moves through an interactive heart balloon, invitation, candlelit cake, birthday reveal, scrapbook memories, timeline, wish jar, and a personal letter.

## Run locally

You need Node.js 22 or newer and npm.

```powershell
cd "F:\VAA programs\va-code\the-21st-chapter"
npm install
npm run dev
```

Open the local address Vite prints (usually `http://localhost:5173/the-21st-chapter/`). Create and check the production build with:

```powershell
npm run build
npm run preview
```

## Personalise the content

- `src/data/config.js`: names, age, invitation, birthday text and scrapbook introduction.
- `src/data/memories.js`: photo paths, titles, captions and dates. Replace the original SVG placeholders in `public/images/memories/` with your own images and update these paths to match (for example, `image-01.jpg`). Components do not need editing.
- `src/data/timeline.js`: replace the explicitly generic sample prompts with your real milestone dates, titles, descriptions and optional local photographs. No sample milestones are claims about your history.
- `src/data/wishes.js`: the ten predefined notes in the wish jar.
- `src/data/letter.js`: the complete final letter.

Timeline image placeholders are in `public/images/timeline/` and named `timeline-01.svg` through `timeline-06.svg`. Store your replacement photos there (or in a subfolder under `public/images/`) and update the corresponding `image` field in `timeline.js`. Compress large photos before adding them; WebP or AVIF is a good option when supported by your workflow.

The `public/images/` artwork is original SVG placeholder art created for this project. The reference `Happy-Birthday` repository has no license file in its local root, so none of its code, photos, or stickers are included here.

## Interactions and audio

- The opening arrow uses Pointer Events. Pull it backward and release; the direction follows the pull and the balloon pops only when the arrow’s path reaches it.
- Music starts only when READY is pressed. Add `public/audio/birthday-music.mp3` for the opening track and `public/audio/after-yes-music.mp3` for the track that begins after YES; both loop and can be muted from the persistent music control. The original, quiet ambient loop is the fallback until those files are added. The reference checkout has no audio file to copy. The balloon pop sound is a short generated noise effect.
- The cake layers, candle and flame animate independently. The blow button always works; no microphone permission is requested.
- Tap a memory for a larger viewer. Use the scrapbook links to scroll to memories, timeline, or the wish jar.
- Wishes are sampled without repeats until all ten have appeared; then a new round begins.
- After the wish jar, the full-screen promise scene has an evasive No button and a Yes response that reveals a replaceable photo and an 18-line handwritten note.
- The small “Begin again” control returns to the balloon opening.
- Reduced-motion settings are respected.

## GitHub Pages

Vite is configured with base path `/the-21st-chapter/`. The workflow at `.github/workflows/deploy.yml` builds and publishes on pushes to `main` or `master`.

1. Push this repository to GitHub.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Push to `main` or `master`, or start the workflow manually from **Actions**.
4. The site will be available at `https://veeresh-annigeri.github.io/the-21st-chapter/` after the workflow succeeds.

## Project map

```text
src/
  App.jsx
  components/Decor.jsx
  data/                    # personalisable content
  hooks/useAmbientMusic.js
  scenes/BirthdayJourney.jsx
  scenes/Scrapbook.jsx
  main.jsx
  styles.css
public/images/
  memories/                # image-01.svg … image-10.svg
  timeline/                # timeline-01.svg … timeline-06.svg
.github/workflows/deploy.yml
```
