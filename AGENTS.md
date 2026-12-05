# AGENTS.md — Conventions for this project

Personal portfolio for a KBTU student (Software Engineering assignment). Static site: Vite + React + TypeScript + Tailwind CSS. No backend, no database, no server code.

## Conventions

- **Content lives in JSON.** Every user-facing string goes in `src/locales/kk.json`, `src/locales/ru.json`, `src/locales/en.json` with identical key structure. Never hardcode texts in components. When adding a key, add it to all three files.
- **Requirement IDs stay in code.** When touching a feature, keep its `FR-xx` / `NFR-xx` comment in place.
- **Section 04 uses one lightweight 2D scene.** `DriveScene` is an inline SVG with CSS animation: a generic crossover, scrolling road dashes, rotating wheels and two dark parallax silhouettes. It has no logos, text or plate.
- **Reduced motion is a first-class case.** Any animation must no-op when `prefers-reduced-motion: reduce` is set; the driving scene must show a static frame (AC-14b).
- **Dark theme, one accent.** Background `ink` (#0c0e12), accent `#ffc21a`. Don't introduce new hues.
- **TypeScript strict.** Type all props and function returns; no `any`.
- **Privacy by default.** No phone numbers, addresses, grades or documents; the email is a placeholder.
- **Peaks are data-driven.** `src/content/peaks.json` is the single source for the mountain range (section 03) and the Home peak counter. One item = one peak; never hard-code peak data or counts in components.

## Acceptance criteria

- **AC-01** — Clicking KK/RU/EN switches all text, `<html lang>`, page title and meta description to that language, from any scroll position, without losing position.
- **AC-02** — On a phone viewport, opening the menu gives access to all 5 sections without horizontal scrolling.
- **AC-03** — see the revised wording below (the old text referred to 3D scenes, which were removed).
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
- **AC-09** — Hovering a peak in section 03 shows a popover with name, altitude, date and photos.
- **AC-10** — On a touch device, tapping a peak opens the same popover.
- **AC-11** — Tabbing to a peak and pressing Enter opens the gallery; Esc closes it and returns focus to the peak.
- **AC-12** — Adding an item to `peaks.json` and rebuilding adds a peak and increases the Home counter by one.
- All 5 sections reachable from the numbered menu (01–05) on desktop and mobile.
- `npm run build` succeeds with no errors; output in `dist/` is deployable to InfinityFree (`htdocs/`).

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
