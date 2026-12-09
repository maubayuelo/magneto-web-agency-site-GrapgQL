# Post-launch design 1 — case hero CLS, /carte v1.5, Home About columns, consent bar

- Spec: none (post-launch design items from the launch log; brief and Phase 1/2 decisions in the session with Mauricio,
  2026-12-09). References: `docs/design/post-launch/` (`about-actual.png`, `about-desired-layout.png`, `bar-actual.png`,
  `bar-desired.png`).
- Author: Dev (Claude Code) · Date: 2026-12-09
- Branch: `fix/post-launch-design-1` from master `d110b83` (#56). Nothing committed or staged.
- CMS read by every local run: **local** (`magneto-cms-2.local`), stale since launch. Production WP is the content
  source of truth. No content difference was "fixed" in code.

## Result
Done. All four items are implemented and the gate passes: lint at baseline, typecheck, tests, full-locale build, a
132-load route sweep and axe with 0 new violations. Five changes go beyond the instructions; they are listed under
**Deviations** for review.

## Phase 1 findings (recap)
- **A. Shamanicca Overview "cut under the image":** not reproducible with the image loaded, on either local or
  production, at 375/768/1440 in EN/FR/ES (gap 16/18/30 px).
  - Cause found: `ProjectDetail/index.tsx` hard-coded `width={1200} height={600}` (2:1) for a 3:2 file (1280×853).
    The browser reserved a box 57 px (375) / 150 px (1440) too short, and the text jumped when the image arrived.
  - The report came from screenshots taken during load.
- **B. /carte Shamanicca line "truncated":** there was no clamp. The 280 px cards left the second card cut by the
  screen edge at rest ("Shamar…", "Online sto…").

## Changes
**Item 3 — Fix A (all case pages, ProjectDetail)**
- `src/app/[locale]/projects/[slug]/api.ts`: the featured image now selects `mediaDetails { width height }`.
  - The EN-original lookup (`FEATURED_MEDIA_FIELDS`) selects them too, so FR/ES get the EN file's size.
  - `MediaNode.mediaDetails` gains optional `width` / `height`.
  - Checked first against the local schema: all 3 projects return 1280×853.
- `src/app/[locale]/projects/[slug]/page.tsx`: maps `imageWidth` / `imageHeight`.
- `src/data/projects.ts`: `ProjectData` gains optional `imageWidth?` / `imageHeight?`. This is the approved type change;
  existing callers are unaffected.
- `src/components/organisms/ProjectDetail/index.tsx`: the hero uses the CMS size, falling back to 1200×600. There is
  no crop frame, so other aspect ratios are never cropped.
- `ProjectDetail.scss`: below 1024 only, `padding-top: 10px` on the description and `margin-top: 0` on its first
  child. The gap under the image goes from 16–18 px to 25 px; ≥ 1024 stays at 30 px.
- Tests:
  - `ProjectDetail.test.tsx`: the CMS size is used, and the fallback is 1200×600.
  - `[slug]/api.test.ts`: the query selects width/height, including in the EN-original selection.

**Item 4 — /carte copy v1.5, LinkedIn row, carousel (Fix B)**
- `docs/copy/carte-copy-v1.md`: bumped to **v1.5**.
  - New Shamanicca line in EN/FR/ES, exactly as given.
  - New keys `closing.linkedinLabel` ("LinkedIn" ×3) and `closing.linkedinName` (EN "Mauricio Bayuelo on LinkedIn" /
    FR "Mauricio Bayuelo sur LinkedIn" / ES "Mauricio Bayuelo en LinkedIn").
- `src/i18n/dictionaries/{en,fr,es}.ts`: the same 3 values.
- `src/i18n/dictionaries/en.test.ts`: fingerprint updated for `carte.work.lines.shamanicca`, plus 2 new keys.
  - The two inserted rows shifted the copy-doc line numbers, so 28 citation comments for later `carte.*` keys were
    renumbered (+2). Comments only; no values changed.
- `src/app/[locale]/carte/contact.ts`: `CARTE_CONTACT.linkedinUrl` constant. There is no CMS fetch (your decision 2).
- `src/app/[locale]/carte/page.tsx`: the LinkedIn row sits after email and "Text me", before the vCard row.
  - It is always rendered, with `target="_blank" rel="noopener noreferrer"`.
  - `aria-label` is the accessible name, and the visible label "LinkedIn" is inside it (WCAG 2.5.3).
  - A decorative ↗ icon fills the action slot.
  - The WORK image `sizes` changes from `280px` to `320px`.
- `src/app/[locale]/carte/Carte.scss`:
  - `--carte-card: min(320px, calc(100vw - 72px))`, with the image scaled at the 280:175 ratio.
  - Trailing spacer `::after { flex: 0 0 calc(100% - var(--carte-card) - 12px) }`, so the last card snaps to the left.
  - Fade mask over the peek (see Deviations).
  - `.carte__row-action--icon`.
- `src/app/[locale]/carte/page.test.tsx`: the closing rows now include LinkedIn, with assertions for name, label,
  `target` and `rel`.

**Item 1 — Home "Meet Magneto", ≥ 1024 only**
- `AboutSection.scss`: at ≥ 1024 the section is a grid of `minmax(0, 28%) | 1fr`, with a 45 px gap and
  `align-items: start`.
  - The body's first paragraph has no top margin, so its first line is level with the H2 top.
  - A title-only or body-only section spans the full width.
  - Below 1024: unchanged (M2). This supersedes design-round-3 M2 at ≥ 1024 only, as instructed.

**Item 2 — Consent bar, ≥ 1024**
- `ConsentBanner/index.tsx`: the Privacy Policy link moves to the end of the body `<p>`.
  - `aria-describedby` now points at a `<span>` holding the body copy, so the region's accessible description is
    unchanged: the existing AC-2 test passes as written.
  - No behaviour change: same handlers and copy keys; Accept and Reject still share one class.
- `ConsentBanner.scss` (≥ 1024):
  - Buttons: `white-space: nowrap`, padding 8/20 px, 44 px tall (min-height 44 kept), two equal grid columns.
  - Bar: padding 15/30 px, `flex-wrap: wrap`, text column `flex: 1 1 480px`.
  - When the text would drop below 480 px (FR/ES at 1024), the buttons wrap under the text, right-aligned and still
    on one line.
  - The link's grid and min-height rules are removed; it is inline now.
  - Below 1024 the only change is the inline link (see Deviations).

## Gate
| Check | Result | Notes |
|---|---|---|
| lint | **passed** (baseline) | 65 errors / 76 warnings, the same as the baseline; none in touched files |
| typecheck | **passed** | `tsc --noEmit` exit 0 |
| tests | **passed** | 62 files, 1047 tests (master 1045, + 2 new ProjectDetail tests; the case-API and /carte page tests were extended) |
| build | **passed** | `ENABLED_LOCALES=en,fr,es npm run build`, no `ALLOW_UNTRANSLATED_LOCALES`. 0 "invalid JSON (status: 202)" lines in build or server logs. 9 project paths prerendered (3 per locale) |
| route sweep | **passed** | 11 routes × EN/FR/ES × 375/768/1024/1440 = 132 loads: all 200, 0 horizontal scroll, on both master and the branch |
| axe | **passed** | 66 runs (11 routes × 3 locales × 375/1440). Master 102 nodes → branch 102 nodes, **0 worse, 0 better**. Only the existing `region` (90) and `heading-order` (12) |
| axe, consent banner | **passed** | Banner-scoped axe, 15 runs (3 locales × 375/768/1024/1280/1440), with `NEXT_PUBLIC_GA_ID=G-LOCALTEST00` set inline: 0 violations on master and on the branch |
| visual | **passed** | Below; screenshots in Evidence |

### Measurements
**Item 3: case hero CLS** on `/projects/shamaniccas-ecommerce`, simulated slow image. Local dev loads the priority
image before first paint, so natural CLS reads 0 on both versions. Method: clear `src`/`srcset`, let the browser lay
out the reserved box, restore `src`, and record `layout-shift` entries.

| Width | Before: reserved → loaded | Before: CLS | After: reserved → loaded | After: CLS |
|---|---|---|---|---|
| 375 | 174 → 231 px | **0.0297** | 231 → 231 px | **0** |
| 1440 | 451 → 601 px | **0.0115** | 600 → 600 px | **0** |

Gap from image to Overview, after: 25 px at 375 and 768, 30 px at 1440, for all 3 cases × EN/FR/ES.

**Item 4: /carte carousel** at rest, all locales:

| Width | Card | Peek | Last card (Trépied) at scroll end |
|---|---|---|---|
| 360 | 288 | 40 px | x = 20 (snaps) |
| 375 | 303 | 40 px | x = 20 |
| 390 | 318 | 40 px | x = 20 |
| 412 | 320 | 60 px | x = 20 |
| 480 | 320 | 128 px | x = 20 |

Before: cards were 280 px with a 48–78 px peek, and Trépied could not reach the left snap point.

**Item 1: Home About ≥ 1024**
- H2 column: 336 px at 1440, 270 px at 1024. The H2 is on one line in EN/FR/ES ("Meet Magneto" / "Découvrir
  Magneto" / "Conoce Magneto").
- The H2 top equals the first paragraph's top in every case.
- At 1023 the flex layout is unchanged; the 768 crops are pixel-identical to master (EN and FR).

**Item 2: consent bar height in px, master → branch** (same local env, banner-only run):

| | 375 | 768 | 1024 | 1280 | 1440 |
|---|---|---|---|---|---|
| EN | 255 → 221 | 208 → 208 | 159 → 149 | 171 → 137 | 171 → **137** |
| FR | 291 → 257 | 262 → 230 | 181 → 181 (wrapped) | 171 → **185** | 171 → **185** |
| ES | 273 → 239 | 208 → 208 | 159 → 159 (wrapped) | 171 → 161 | 171 → 161 |

- Buttons at ≥ 1024: **44 px tall, one line, in every locale** (before: 78–122 px, wrapped).
- Accept and Reject share a class and have equal widths (EN 204, FR 290, ES 223 at 1440).
- Focus ring: visible, 2–3 px solid purple (Tab to Accept at 1440 in each locale).
- No horizontal scroll.
- How 480 was chosen: thresholds of 420–640 px were tried. 480 is the best at 1024–1440 in all 3 locales. With 420,
  ES at 1024 grows to 171 px. Wrapping FR at 1440 makes it worse (191 px).
- Google: no analytics host was requested before any choice. The only Google requests are `fonts.googleapis.com/css2`,
  present on master too and disclosed as outside this rule in ADR 0007. Accept was never clicked.

**Query hash (intended change).** `GET_PROJECT_BY_SLUG_QUERY` (case page, `src/app/[locale]/projects/[slug]/api.ts`):
- sha256 `7ff192ee6dff5dd27c1941c833f51e97433fccef07239779aa4e60602e89d885`
  → `070ca534f14fdd8c07e29896f30b6589f65617c3078a40d9aa0e35545a091beb`.
- Why: the hero now reads the file's own `mediaDetails { width height }` (Fix A).
- The repo has no stored hash for this query. `api.test.ts` compares the exported constant and its parts, and was
  extended. The hashes are recorded here for traceability.
- `GET_PROJECTS` (list, home, sitemap) is unchanged.

## Evidence
- Folder: `~/Documents/projects/magneto/backups/post-launch-design-1/`
  - `shots/`: 37 before/after pairs (`*_before.png` = master `d110b83`, `*_after.png` = this branch):
    - `1-about_{en,fr}_{1440,1024,768}`
    - `2-consent_{en,fr,es}_{1440,1024,768,375}`
    - `3-case-loaded_en_{375,1440}` and `3-case-during-load_en_{375,1440}` (reserved box shown in magenta)
    - `4-carte-work_{en,fr,es}_{360,375,390}`, `4-carte-work-end_*_375`, `4-carte-closing_*_375`
  - `check-{before,after}.json` (sweep + axe), `banner-{before,after}.json` (bar sizes, focus, scoped axe, Google
    requests), `hash-{old,new}.txt`.
  - `scripts/`: `check.cjs`, `axe-diff.cjs`, `banner.cjs`, `shots.cjs`. Run them with Playwright 1.62.1 from the npx
    cache: `NODE_PATH=~/.npm/_npx/705bc6b22212b352/node_modules node <script>`. axe-core comes from `node_modules`.
- **Master baseline:** built and served from a `git archive d110b83` export in the session scratchpad, with
  `node_modules` symlinked and the env inline:
  - the local CMS URLs;
  - `ENABLED_LOCALES=en,fr,es`, `DISABLE_SMTP=1`, `NO_INDEX=1`, `NEXT_PUBLIC_NO_INDEX=1`;
  - for banner runs only, `NEXT_PUBLIC_GA_ID=G-LOCALTEST00`.
- **The branch** was served from the repo with the same inline overrides. `.env.local` was never read or edited.
- All servers ran on port 3100, one at a time. Each PID I started was stopped; ports 3000 and 3100 are free.
- Commands (trimmed): `npm run lint`, `npm run typecheck`, `npm test -- --run`,
  `ENABLED_LOCALES=en,fr,es npm run build`, `next start -p 3100`, `PORT=3100 next dev`.

## Deviations from the spec
These are the changes beyond your instructions, for review.
1. **LinkedIn URL from the live footer.** Your decision gave a `<LINKEDIN_URL>` placeholder. I used the URL the
   production footer links to: `https://www.linkedin.com/in/maubayuelo/` (read from the public homepage HTML). It is
   a constant in `CARTE_CONTACT`. Replace it there if it should differ.
2. **Fade over the carousel peek.** With `min(320px, calc(100vw - 72px))` alone, the 40 px peek still showed "Shan" /
   "Magne", which fails "no readable partial text".
   - I added a mask on the list, opaque to card + 24 px and then 8%, so the next card shows as a ghosted edge. At
     15% the letters were still faintly legible.
   - The mask is fixed to the list box, so whichever card is snapped is never faded.
   - Remove the 3 mask lines in `Carte.scss` (`$peek-fade`) to drop it.
3. **Privacy Policy link inline at every width, not only ≥ 1024.** It is one element, and duplicating it per
   breakpoint would give two links in tests and the DOM. Effects:
   - Phones lose the link's own row: 375 px bars are 34 px shorter in every locale.
   - At 768 the link sits at the end of the text, with the same height in EN/ES and FR 262 → 230.
   - **Focus order changes**: heading → Privacy Policy → Accept → Reject (it was Accept → Reject → Privacy Policy).
   - On phones the link is now an inline target (WCAG 2.5.8 inline exception) instead of a 24 px block.
   - Copy keys, text and handlers are unchanged.
4. **FR consent bar is taller at 1280–1440: 171 → 185 px.** The single-line FR buttons ("Accepter les outils
   d'analyse" / "Refuser les outils non essentiels") take 590 px. That leaves a 518 px text column, where the FR body
   plus the inline link need one more line. Wrapping the buttons under the text is worse (191 px). Every other
   locale and width is the same or lower. The short labels of the follow-up task should remove this; the threshold
   will be re-measured there.
5. **Reference file names** differ from those announced (`about-actual`, `about-desired-layout`, `bar-actual`,
   `bar-desired`). `bar-desired.png` also shows a smaller, pill-shaped hero CTA. That is not part of this brief and
   was not changed.

## Issues found (not fixed)
- **Dangel hero metadata:** the CMS says 1280×853, but the optimized file comes back 1280×850. That is a 0.35%
  height mismatch at most (≤ 2 px at 1440). Re-check in production WP if it matters.
- **Wider phones see more of the next card:** 60 px at 412, 128 px at 480, because of the 320 px cap you chose. The
  fade (deviation 2) covers that area too.
- **Local CMS warm-up:** right after Local starts, `magneto-cms-2.local` answered HTTP 405 HTML for about a minute,
  and the dev server cached those failures. Local only.
- **Google Fonts** load before consent from `typography.scss:4`. This is known and documented in ADR 0007
  ("self-hosting is deferred").
- **Untracked macOS file:** `docs/design/post-launch/.DS_Store` exists but is ignored by `.gitignore:160`.

## Proposed commits
Leave everything unstaged until you review. Suggested split (`carte/page.tsx` has hunks for both /carte commits):
- `fix(projects): reserve the case hero's real size from the CMS to remove the load shift` — `[slug]/api.ts`,
  `[slug]/api.test.ts`, `[slug]/page.tsx`, `src/data/projects.ts`, `ProjectDetail/index.tsx`, `ProjectDetail.scss`,
  `ProjectDetail.test.tsx`
- `feat(carte): copy v1.5 — own-project Shamanicca line and LinkedIn contact row` — `carte-copy-v1.md`,
  `dictionaries/{en,fr,es}.ts`, `en.test.ts`, `carte/contact.ts`, `carte/page.tsx` (row + icon), `carte/page.test.tsx`
- `fix(carte): fluid work cards with a 40 px faded peek; last card snaps left` — `Carte.scss`, `carte/page.tsx`
  (`sizes`)
- `style(home): Meet Magneto heading and body in two columns at ≥ 1024` — `AboutSection.scss`
- `style(consent): lower desktop bar with single-line buttons and inline policy link` — `ConsentBanner/index.tsx`,
  `ConsentBanner.scss`
- `docs: post-launch design 1 references and report` — `docs/design/post-launch/*.png`,
  `docs/reports/post-launch-design-1.md`

## Time
Active human time: unknown. Agent time: about 3 h (estimated), including the Phase 1 investigation and three
screenshot re-runs. Waiting: the reference images, about 1 h (estimated).
