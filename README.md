# Ekaterina Fomichyova — Personal Portfolio

Personal portfolio website for a KBTU (Kazakh-British Technical University) student, built for a Software Engineering assignment. Fully static: it needs no backend, no database, and no server-side code, so it can be hosted on any static hosting (built for InfinityFree).

## Scope

- **FR-01** — Three languages (KK / RU / EN) with full content. All texts live in `src/locales/kk.json`, `src/locales/ru.json`, `src/locales/en.json` — content is fully separated from presentation.
- **FR-02** — Language can be switched from every page/section (selector is always visible in the header and footer) without losing scroll position. On switch, `<html lang>`, the page title and the meta description update too (AC-01). The choice is remembered in `localStorage`.
- **FR-03** — Five content sections: 01 Education, 02 Academic achievements, 03 Sports achievements (athletics counters + the interactive "My peaks" range, FR-09), 04 Extracurricular activities, 05 Plans for study and career.
- **FR-04** — The Education section is expandable (University / School accordion rows).
- **FR-05** — Home screen with a short intro and animated stat cards.
- **FR-06** — Lightweight 2D animated scene in section 04 with a reduced-motion fallback. An inline SVG shows a generic compact crossover driving along a road with looping dashes, rotating wheels and two parallax background silhouettes. It uses only existing dark tones and the amber accent, with no logos, text or license plate.
- **FR-07** — Footer with an "email me" link (placeholder address, no contact form) and a short privacy statement.
- **FR-08** — Scroll-triggered animations: reveal transitions and animated number counters for sports results.
- **FR-09** — Interactive peaks map driven by the data file `src/content/peaks.json`: one JSON item = one peak, height proportional to real altitude. The Home "peaks conquered" stat card counts the same file (no hard-coded number). Three parallax ridge layers, the front ridge draws itself on scroll, markers pulse; all disabled under reduced motion.
- **FR-10** — Photo gallery per peak: hover (desktop) or tap opens a popover with name, altitude, date and photo thumbnails; Enter/click opens a lightbox with next/previous buttons, arrow keys, touch swipe and Esc to close (focus returns to the peak).

### Non-functional

- **NFR-01** — Responsive from small phones to desktop; the mobile menu lists all five sections with no horizontal scrolling (AC-02).
- **NFR-02** — Accessibility: semantic HTML, skip-to-content link, keyboard navigation with visible focus rings, ARIA attributes on the menu/accordion/animated scene, sufficient contrast, reduced-motion support.
- **NFR-03** — Privacy: no phone numbers, addresses, grades or documents.
- **NFR-04** — Security: static output only, no secrets, no inline scripts, no user input handling.
- **NFR-05** — Performance: the driving scene is inline SVG/CSS with no heavy runtime library; animation starts only in view and pauses off-screen.
- **NFR-06** — Maintainability: React components, JSON content files, this README and `AGENTS.md`.

## Stack

Vite + React + TypeScript + Tailwind CSS. No 3D runtime or external scene library is required.

## Commands

```bash
npm install       # install dependencies
npm run dev       # local development server
npm run build     # production build into dist/
npm run preview   # preview the production build locally
```

## Deploying to InfinityFree

The production build is plain HTML/CSS/JS in `dist/`.

1. Run `npm run build`.
2. Upload **the contents of `dist/`** (not the folder itself) into `htdocs/` via the InfinityFree file manager or FTP.
3. Make sure `index.html` sits directly in `htdocs/` (i.e. `htdocs/index.html`).

No `.htaccess` changes, databases or PHP files are required.

## Project structure

```
src/
  locales/          # kk.json / ru.json / en.json — ALL user-facing texts
  content/          # peaks.json — structured data (peaks, altitudes, dates, photos)
  i18n/             # language context, <html lang>/title/meta sync
  components/       # header, footer, language selector, DriveScene, peaks UI
  sections/         # home + the five numbered content sections
  hooks/             # scroll reveal + counter hooks
public/             # favicon, photos/peaks/ (peak photos)
```

## Acceptance criteria updates

- **AC-13 — SUPERSEDED by AC-13b** — The former 3D crossover silhouette criterion is no longer applicable.
- **AC-14 — SUPERSEDED by AC-14b** — The former WebGL fallback criterion is no longer applicable.
- **AC-15 — SUPERSEDED by AC-15b** — The former 3D render-loop criterion is no longer applicable.
- **AC-13b** — When section 04 scrolls into view, the 2D car animation plays.
- **AC-14b** — With `prefers-reduced-motion` enabled, a static frame is shown.
- **AC-15b** — When section 04 is off-screen, the animation pauses.
- **AC-16** — For any set of peaks in `peaks.json`, every peak is a local maximum of the ridge and every valley is lower than both neighbouring summits. Checked by `npx tsx scripts/check-ridge.ts`.
- **AC-17** — Every marker is centred on its summit point of the ridge.
- **AC-18** — The popover of the highest peak (desktop 1280 px and mobile 360 px; kk, ru, en) is fully inside the viewport and below the sticky header, including the "Open photos" button. On screens narrower than 640 px it is a bottom sheet.
- **AC-19** — A popover for a peak near the left or right edge is not cut off horizontally.
- **AC-20** — With the gallery open (any screen size from 360x740 to 1920x900, any scroll position), the photo, caption and all gallery buttons are fully inside the screen; closing the gallery keeps the page at the same scroll position.

## Checks

- `npm run typecheck`, `npm run lint`, `npm run build`
- `npx tsx scripts/check-ridge.ts` — geometry check for AC-16/AC-17 (tsx is downloaded on demand and is not a project dependency).
- Browser checks (popover position in kk/ru/en, mobile bottom sheet, keyboard, reduced motion) were run with Playwright against the production build; results are in `docs/changes.md`.

## Adding a peak (AC-12)

1. Add one item to `src/content/peaks.json`:

```json
{
  "slug": "my-peak",
  "altitude": 3000,
  "dates": ["2026-05-01"],
  "photos": ["photos/peaks/my_peak1.webp"],
  "name": { "kk": "...", "ru": "...", "en": "..." }
}
```

2. If photos exist, put them in `public/photos/peaks/` (compressed, `.webp` preferred; NFR-05).
3. Rebuild. A new peak appears in the range and the Home counter increases by one automatically.

Notes: altitudes and dates are real data — never invent them. If a photo file is not uploaded yet, the UI shows a neutral "photo coming soon" placeholder. Missing dates are simply hidden.

## Lightweight scene credits

The Section 04 driving scene is an original inline SVG illustration created for this portfolio. It uses flat vector shapes and CSS animation only; it has no external model files, textures, logos, badges, license plates or external car assets. It is intentionally a generic compact crossover rather than a branded vehicle.

### Acceptance criteria added or revised on 5 December 2026

- **AC-03 (revised)** — With reduced motion enabled, the driving scene, the ridge drawing, the marker pulses and the counters show their final static state (the original wording mentioned 3D scenes).
- **AC-04** — In the Education section, activating the University or School row with mouse or keyboard expands it and announces the state (`aria-expanded`).
- **AC-05** — In every language, the footer shows a contact link and a privacy statement.
- **AC-06** — The deployed site contains no phone number, home address, university grade or document scan.
- **AC-07** — After choosing a language and reloading the page, the same language is still active.
- **AC-08** — On the deployed site all requests go to the site's own domain.
- **AC-21** — The three language buttons have different accessible names that start with their visible text ("KK — Қазақша"). *(review A-01)*
- **AC-22** — Small text has a contrast ratio of at least 4.5:1 (automated check reports no `color-contrast` findings). *(review A-04)*
- **AC-23** — With JavaScript off, a readable fallback (name, university, notice in three languages, contact link) is shown; when printing, all sections are visible; without `IntersectionObserver` nothing stays hidden. *(review M-01)*
- **AC-24** — If browser storage is blocked, the site still renders and the language can be switched for the current visit. *(review M-02)*
- **AC-25** — While the gallery is open, keyboard focus cannot reach the page behind it; after closing, scrolling and focus are restored. *(review A-02, corrected)*
