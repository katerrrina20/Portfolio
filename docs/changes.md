# Change log

## CR-03 — Replace 3D car with lightweight 2D scene

**Date:** 2026-12-04

### Reason

The procedural 3D car did not reach acceptable visual quality. The portfolio is simplified for better performance and maintainability.

### Result

- Removed the Three.js scene, lazy loader, 3D fallback illustration, and Three.js dependencies.
- Added `src/components/DriveScene.tsx`, an inline SVG flat scene for section 04.
- The scene shows a generic compact crossover driving on a road with looping road dashes, rotating wheels, and two dark parallax background silhouettes.
- Animation starts when the scene enters the viewport and pauses when it leaves the viewport.
- `prefers-reduced-motion` shows a static frame.
- Localized accessible labels were added for KK, RU and EN.
- Requirements updated: FR-06 now describes the 2D scene; AC-13, AC-14 and AC-15 are marked SUPERSEDED, with AC-13b, AC-14b and AC-15b added.

## CR-04 — Realistic mountain range, popover clipping, small defects

**Date:** 2026-12-05
**Tool:** Claude (Anthropic) — the free bolt.new tokens were used up, so these changes were made in Claude from the exported project and then reviewed and tested by the author.

### Defects found

| # | Defect | Cause | Fix |
|---|--------|-------|-----|
| D-01 | The popover of the highest peaks was cut off at the top | It was rendered inside the container that has `overflow-x: auto` (which also clips vertically) | `PeakPopover` is rendered in a portal on `document.body` with measured `fixed` coordinates; flips below if there is no room above; clamped to the viewport and below the sticky header; bottom sheet under 640 px |
| D-02 | The ridge looked like a line chart; low peaks became V-shaped dips | The front ridge was a straight polyline through the summits only | `src/lib/ridge.ts` builds a deterministic ridge: valleys between summits are lower than both neighbours, jagged slopes, rock faces, snow caps above 3300 m |
| D-03 | Markers sat about 40 units below the ridge | Marker `top` used the viewBox height (420) but the ridge used `BASE_Y` (380) | Marker position is taken from the same summit point as the ridge |
| D-04 | Hover did not open the popover (only click/focus did) although AC-09 requires it | `onPointerEnter` was never implemented | Mouse hover opens it; the pointer can move onto the popover without it closing |
| D-05 | After closing the gallery, focus was lost (AC-11) | Focus was not restored | Focus returns to the peak marker |
| D-06 | Kazakh dates printed as "2026 M10 11" | The browser had no Kazakh month names for `Intl.DateTimeFormat` | Month names are written out in `src/content/peaks.ts` (**kk month names and date format should be checked by a native speaker**) |
| D-07 | Tabbing to a peak that was off-screen closed its popover at once | The popover closed when its marker was outside the viewport while the page was still smooth-scrolling | It is hidden while the marker is off-screen and shown again when it is visible |
| D-08 | Lint error `lang` unused in `PeakGallery.tsx` | Leftover variable | Removed |

### Other changes

- Scroll parallax writes a CSS variable instead of re-rendering React on every scroll event; it only runs while the section is on screen.
- New locale key `peaks.closePopoverLabel` (kk/ru/en).
- New requirements/criteria: AC-16 to AC-19 (see README).

### Verification (production build, Chromium via Playwright)

- `npx tsx scripts/check-ridge.ts`: real data, determinism, adding a peak (+1 summit) and 500 random data sets with 1–20 peaks all pass.
- 60 hover checks on desktop 1280 px (kk, ru, en; 3 scroll positions) and 21 tap checks on mobile 360 px: popover fully inside the viewport.
- Markers within 0.05 viewBox units of their summit.
- Enter opens the gallery, Esc closes it, focus returns to the peak; popover opens on keyboard focus; Esc closes it.
- No horizontal page scroll at 360 px in all three languages; reduced motion shows a fully drawn ridge without pulsing markers.

### Not verified

- Real phones and other browsers (Safari, Firefox) were not tested.
- AC-15b (animation pauses off-screen) was not measured.

## CR-05 — Gallery pushed below the screen (found on the live site)

**Date:** 2026-12-05 · **Tool:** Claude (Anthropic); defect reported by the author from the deployed site.

| # | Defect | Cause | Fix |
|---|--------|-------|-----|
| D-09 | On the live site the gallery photo was shifted down the page and could not be scrolled to; after closing, the page jumped up by about 670 px | The gallery used `position: fixed` inside the animated section. A transformed ancestor makes `fixed` relative to that ancestor, not to the screen, and page scrolling is disabled while the gallery is open | `PeakGallery` is rendered in a portal on `document.body`; its frame is limited by the screen height; the overlay can scroll as a fallback |
| D-10 | On a phone, 2 of 3 thumbnails in the Ice Grotto popover showed the "photo coming soon" placeholder | The placeholder is shown only when the browser reports that the image failed to load. Root cause not yet confirmed (network, or files on the host) | Open: direct URL check and file sizes on the host to be done by the author |

**Why it was missed earlier:** the first browser tests only checked that the gallery opens and closes, not where the photo is. The new check measures positions.

**New criterion:** AC-20 (see README).

**Verification (Chromium, production build):** a test that opens the gallery at 6 screen sizes (1280x600, 1280x800, 1366x650, 360x740, 740x360, 1920x900) with the page scrolled down. On the previous version it fails at all 6 sizes (photo bottom at 899 px on a 600 px screen; scroll jump after closing). On the fixed version it passes at all 6. The full regression run (17 checks) still passes.

**Known limitation:** the popover thumbnails load the full-size photos (up to 412 KB each, about 1 MB per popover), which is slow on mobile data. Smaller thumbnails are a possible improvement (not done).

**Also in this release:** the three social-preview tags left over from the bolt.new template (og:image, twitter:card, twitter:image pointing to a bolt.new address) were removed from `index.html` (finding E-06).

**Contact address:** the placeholder email in `footer.email` (kk, ru, en; line 151) was replaced with the author's dedicated contact address. Checked: the footer link is `mailto:` that address in all three languages; no `example.com` remains in the build.

## CR-06 — Content decisions of the author (5 December 2026)

| Decision | Result | Change in the site |
|---|---|---|
| Name of the company in the internship plan (E-01) | General wording: "an international IT company" instead of the company name | `plans.items[0].text` in kk, ru, en |
| Dates of mountain trips (E-01) | Full dates kept; accepted risk: the dates show when the author is in the mountains | none |
| Evidence for sports claims (E-03c) | The author did not prepare diplomas or protocols; accepted risk. The claims are stated by the author as true | none |
| UNT score (121) | Kept; the author treats it as an exam result, not a university grade | none |
| Counter "peaks conquered" (7) | Kept; the lake and the ice grotto are counted as peaks in the common mountaineering sense | none |

## CR-07 — Agentic code review and its outcome (5–6 December 2026)

**Reviewer:** Claude (Anthropic), asked by the author with a fixed prompt (see 03_AI_Evidence). Scope: repository at commit `d6ce082`, four areas: requirements, security, accessibility, maintainability. 16 findings (A-01..A-06, R-01, R-02, S-01..S-03, M-01..M-05). The author checked the findings in the code and decided as follows.

| Finding | Decision | What was done | Verified by |
|---|---|---|---|
| A-01 language buttons share one name | **Accepted** | Each button has its own name starting with its visible text, plus `lang` | AC-21; axe: no `label-content-name-mismatch` in kk, ru, en |
| A-04 low-contrast small text (3.8:1) | **Accepted** | `text-white/40` replaced by `text-white/60` in 4 places | AC-22; axe: no `color-contrast` |
| R-02 privacy statement inaccurate | **Accepted** | "university grades"; added that only the chosen language is stored in the browser (kk, ru, en); the new Kazakh sentence was shown to the author | text check |
| M-01 content hidden without JavaScript or scrolling | **Accepted** | Real title and description in `index.html`, `<noscript>` fallback in three languages with the contact link, print rule, guards for a missing `IntersectionObserver` (5 places) | AC-23; tests with JavaScript off, print emulation and observer removed |
| M-02 unguarded `localStorage` | **Accepted** | Both calls wrapped in `try/catch` | AC-24; test with blocked storage |
| A-02 no focus trap in the gallery | **Corrected** | The reviewer proposed a focus trap. The author chose to make the rest of the page `inert` while the gallery is open (less code, same effect); the previous body overflow is now restored | AC-25; Tab pressed 8 times never reaches the page; focus returns to the peak |
| S-02 add a Content-Security-Policy | **Rejected** | No change. Reason: the site loads nothing from other domains, so the gain is small, and a strict policy can break inline styles and animations; there is no time to re-test everything before the deadline | none needed |
| A-03, A-05, A-06, S-01, S-03, M-03, M-04, M-05 | Deferred | Listed as known limitations | S-01 (HTTPS redirect) to be checked by hand |
| R-01 criteria split and stale | Deferred, docs only | AC-03 wording corrected and AC-04..AC-08 and AC-21..AC-25 written into README and AGENTS (documentation only, no code) | read the files |

**Regression after the fixes (Chromium, production build):** 17/17 browser checks, gallery positions at 6 screen sizes, ridge geometry check, and 15/15 new tests for the fixes all pass. The two ESLint warnings remain (finding M-05).
