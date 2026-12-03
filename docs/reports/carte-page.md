# Report — /carte (business-card QR page)

- Spec: `docs/specs/carte-page.md` rev 0.5 (Approved) · Copy: `docs/copy/carte-copy-v1.md` v1.4 (Approved 2026-12-03, O-4 closed)
- Branch: `feat/carte-page` (12 commits on `master`, HEAD `5e361e6` + this step)
- Author: Dev · Date: 2026-12-03

## Result

Code-complete. Steps 0–11 are done, and every acceptance check the Dev can run locally passed.

O-4 is closed: Mauricio approved copy v1.4 on 2026-12-03, so AC-G4 passed and nothing blocks the merge.

Still open before release:
- **AC-V3:** Android test (iPhone passed).
- **AC-GA2:** GA DebugView check.
- **Preview submit:** one end-to-end submit on the preview, email received.
- **Desktop Firefox:** check the vCard link (not installed here).
- **Mauricio's other checks:** axe DevTools and Lighthouse (no extension here), and the AC-P* production checks.

## Changes

| Step | Commit | What |
|---|---|---|
| 0 | `9ed54e6` | Spec, brief, mockups, copy, the two portrait files (Mauricio's). |
| 1–2 | `6e98a42` | `routing.ts`: `isCartePath`, `pickCarteLocale`, `resolveCarteRequest` (Accept-Language, `?lang=` skips detection, no cookie). Middleware wiring. Temporary `redirects()` removed from `next.config.ts`. |
| 3 | `b9b4146` | `SiteChrome` hides the Header / Footer on carte paths. `LanguageSwitcher` optional `choiceParam`. |
| 4 | `c6ba69e` | `carte` dictionary namespace (EN/FR-CA/ES) from copy v1.2 + EN fingerprint. |
| 5 | `4e4b23f` | `carte/page.tsx`, `api.ts`, `types.ts`: 3 projects + services loaders, `noindex, follow`. |
| 6 | `b29c0ba` | First screen (top bar, hero, offer) + `Carte.scss`. |
| 7 | `bc56ac6` | WHAT I DO, WORK scroll-snap list (linked cards), closing card, footer. |
| 7b | `6e7eb98`, `fc9c572` | Copy v1.3: chip → `#work`, phone row `sms:`. Smooth scroll to `#work` (reduced motion → jump). |
| 8 | `d84917e` | `src/app/vcard/[file]/`: vCard 3.0 per enabled locale, photo, folding, `inline`. Build fails if the photo is missing. |
| 9 | `6c60833` | `CarteView` (`#saved` / `#ideas`), `CarteRequestForm`, `analytics.ts` (2 GA events), validator `utils/carte-request.ts`, `EMAIL_RE` exported. Copy v1.4 `confirm.backAfterSuccess`. |
| 10 | `5e361e6` | `pages/api/carte-request.ts` + `src/__tests__/api/carte-request.test.ts`. |
| 11 | (staged) | `src/app/sitemap.xml/route.test.ts`: the AC-S2 assertion (no `carte` in the sitemap), which no earlier step had added. This report. |

## Gate

| Check | Result | Notes |
|---|---|---|
| lint | **passed** | 65 errors / 76 warnings = the current baseline 65 / 76, so 0 new. The spec's AC-G1 cites the older 115 / 110. No line in any carte file. |
| typecheck | **passed** | `tsc --noEmit` exit 0. |
| tests | **passed** | 61 files, 1038 tests. |
| build | **passed** | Run without `ALLOW_UNTRANSLATED_LOCALES`, with `ENABLED_LOCALES=en,fr,es`. Exit 0, 0 × `invalid JSON (status: 202)`, 0 × ECONNRESET. `/[locale]/carte` prerendered for en/fr/es, `/vcard/[file]` for 3 files, `ƒ /api/carte-request`. Built from the tree committed as `5e361e6`. Step 11 changed only a test file, so the build was not rerun. |
| AC-G4 copy | **passed** | `grep -n "TODO]"` in the 3 dictionaries: 2 matches, both header comments describing the guard, none in the `carte` namespace. Copy v1.4 approved by Mauricio, 2026-12-03 (O-4 closed). |
| visual (routes · viewports · locales) | **passed (Dev part)** | `/carte`, `/fr/carte`, `/es/carte` × 375 / 768 / 1440, both views. The rest of the site × 3 widths (AC-E1). Measured in same-origin iframes of exact size, because the Chrome window can't go below 614 px. |

## Evidence

All checks ran against `next start -p 3100` (Dev's own PID), with `ENABLED_LOCALES=en,fr,es`. Mauricio confirmed `.env.local` (A-11): local CMS, `DISABLE_SMTP=1`, GA and GTM IDs commented out.

**Routing**

| AC | Result |
|---|---|
| R1 | `/carte` → 200. `grep 'redirects\|/carte' next.config.ts` → 0 lines. |
| R2 | `fr-CA,fr;q=0.9,en;q=0.8` → 307 `/fr/carte`, `cache-control: private, no-store`. |
| R3 | `es-MX` → 307 `/es/carte`. `en-US,fr;q=0.8` → 200. `de-DE` → 200. `de-DE,es;q=0.5` → 307 `/es/carte`. |
| R4 | `?utm_source=x&utm_medium=y` + FR → `location: /fr/carte?utm_source=x&utm_medium=y`. |
| R5 | `?lang=en` + FR → 200. `?lang=` + FR → 200. |
| R6 | `/fr/carte`, `/es/carte`, `/fr/carte?lang=fr` with `Accept-Language: en` → 200. |
| R7 | `/carte/` → 308 `/carte`. `/en/carte` → 404. |
| R8 | `set-cookie` across 16 requests (4 Accept-Language values × 4 carte URLs) → 0. |
| R9 | `/`, `/services`, `/contact`, `/projects/trepied-trepied-ca` with FR → 200, no `location`. `/fr/services` with ES → 200. `/does-not-exist` → 404. |

**SEO**
- **S1:** `<meta name="robots" content="noindex, follow"/>` on `/carte`, `/fr/carte` and `/es/carte`.
- **S2:** `sitemap.xml` contains `carte` 0 times. Unit test added in step 11.

**vCard**
- **V1:** `fr.vcf` → 200, `text/vcard; charset=utf-8`, `inline; filename="Mauricio-Bayuelo.vcf"`. `nope.vcf` → 404.
- **V2:**

  | File | Size | Line endings | Longest line | Fields |
  |---|---|---|---|---|
  | en | 12 362 B | CRLF only (0 bare LF) | 75 octets | `VERSION:3.0`, `TEL;TYPE=CELL:+15144154887`, TITLE Founder, PHOTO line present |
  | fr | 12 382 B | CRLF only | 75 octets | same, TITLE Fondateur |
  | es | 12 372 B | CRLF only | 75 octets | same, TITLE Fundador |

- **G3 photo check (step 8):** with the photo renamed, the build fails (exit 1) with a clear message. The file was restored: `git diff --exit-code` is clean, 8 678 bytes, SHA-256 matches.
- **V3:** iPhone passed on the Vercel preview (Mauricio). O-6 decided: `inline`. Android is pending.

**vCard link on desktop** (added to step 11)
- **Chrome 1x on macOS (automated tab):**
  - The click switches to the confirmation view immediately (`#saved`, status box), and the page stays in place.
  - The `.vcf` request returns 200, then Chrome cancels it as a page navigation (`net::ERR_ABORTED`), which is how Chrome hands a file it won't display to the downloads manager. So: no raw text and no Contacts prompt.
  - No new file appeared in `~/Downloads` from this automated session. An earlier `Mauricio-Bayuelo.vcf` (12 362 B, the EN file) saved at 10:41 suggests a normal Chrome window downloads it.
  - **Mauricio to confirm** in his own Chrome: download bar, then opening the file goes to Contacts.
- **Firefox:** **not run** (not installed on this Mac). Mauricio to check: download, open with Contacts, or raw text.

**Form and API**

| AC | Result |
|---|---|
| F1 | Real browser submit on `/fr/carte#ideas`: "C'est noté, merci !" with the email; the success block gets focus; the server logs `DISABLE_SMTP=1: carte request not delivered`. Valid curl POSTs (with a site / no site) → `{success:true, delivered:false}`. |
| F2 | Empty submit → 2 inline errors, `aria-invalid`, focus on the website field (9 viewport × locale runs). curl invalid → 400 `fields:["website","email"]`. |
| F3 | Honeypot → 200 `{success:true}`, log "dropped (honeypot)". `elapsedMs` 999 / missing / `"5000"` (string) → the same, "dropped (timing)". Unit tests: transport not called. The visitor's email appears 0 times in the server log. |
| F4 | Unit tests: `Newsletter: no` / `Newsletter: YES (box ticked)` (the checkbox itself is hidden until 5e). |
| F5 | Unit tests: offline → `errors.network` alert, values kept, no GA. 500 then retry → success, GA fires once. Not run with DevTools offline. |

**Browser**

| AC | Result |
|---|---|
| A1 | Banner dismissed (390×844): all 4 blocks above the fold (step 6). With the banner showing: **not run**, since the banner needs a GA ID (preview). |
| A2 | No site header or footer on carte. Switcher hrefs `/carte?lang=en`, `/fr/carte?lang=fr`, `/es/carte?lang=es`; `aria-current` on the active one; each target 44×44. |
| A3 | Layout-shift observer at 375 → CLS 0 in all 3 locales. 0 plain `<img>` (all `data-nimg`), 0 images without `alt`. Lighthouse not run. |
| A4 | Manual: `lang` en / fr-CA / es; one `<h1>`; heading order h1 → h2 → h3; WORK `<ul>` labelled (Work / Réalisations / Proyectos); its links are tabbable; no duplicate ids. Tab order follows the visual order. **axe DevTools not run** (extension not available here). |
| A5 | 63 px peek at 375, snap to 292, no autoplay, cards link to `/projects/<slug>` (step 7). |
| A6 | Passed at 9 viewport × locale combinations: vCard → `#saved` (query kept), status box, heading focused, page hidden, scroll 0. Reload → the same view. "Get my ideas" → `#ideas`, no status box. Back → no fragment, focus on the opener. Storage 0 → 0. |
| A6 focus re-check (step 10 observation) | Keyboard path: "Get my ideas" → heading → back → "Get my ideas". Closing vCard row → heading → back → closing row. Real mouse after a reload on `/es/carte#ideas` → focus log `carte__back` → `ideas`. After a successful send: `#ideas` → `ideas`, `#saved` → `hero-vcard`. Fragment-only `#saved` → `#ideas` → `ideas`. The one wrong landing seen in step 10 (focus on the hero vCard) did not reproduce in any of these paths. |
| A7 | `/carte?lang=en` with `Accept-Language: fr-CA` → 200, `<html lang="en">`. Bare `/carte` with FR → 307 `/fr/carte`. |
| A8 | Both "Book a call" controls open the booking dialog (the site's pre-qualification modal). Escape closes it and returns focus to the button. `utmContent="carte_top"` / `"carte_closing"` is passed to `CalendlyButton`, and `utils/calendly.ts:89` sets `utm_content` on the Calendly URL. The Calendly step itself was not opened. |

**Analytics and rest of the site**
- **GA1:** across the vCard tap and the form send, the tab made 0 requests to `googletagmanager` or `google-analytics`. GA is not configured locally.
- **GA2:** Mauricio, on the preview.
- **E1:**
  - Header and footer are visible at 375 / 768 / 1440 on `/`, `/services`, `/packages`, `/projects`, `/about-magneto`, `/contact`, `/privacy-policy`, `/fr`, `/es` and the 404 (after hydration). No horizontal scroll.
  - Mobile menu at 375 on `/`, `/fr`, `/es`: opens with 8 items. The switcher hrefs stay plain (`/`, `/fr`, `/es`, no `?lang`) with `aria-current`.
  - `Header` has no diff against `master`.
  - Before/after screenshots were **not taken**.
- **RSC payload on `/fr/carte`** (backlog measurement): 39 229 B in total. The site `Header` renders nothing (0 `header__` markup). The `FooterLoader` subtree is still serialized: 1 row, 792 B (`footer__links`, …), never rendered. See Issues.

## Deviations from the spec

1. **WORK card images:** `alt=""` (decorative; the card title names the link). `carte.work.imageAlt` stays in the dictionaries, unused.
2. **"Get my ideas"** is a link (`href="#ideas"`), not a `<button>`, so it works without JS.
3. **Two extra dictionary keys:** `form.identificationLine` and `form.privacyLineWithNewsletter` (kept for 5e).
4. **Newsletter checkbox and identification line** hidden until phase 5e (copy v1.2). `carte_request_sent` is sent without the `newsletter` param.
5. **`/en/carte` 404** renders without the site chrome (it's a carte path).
6. **Chip 2** is an in-page link to `#work` (copy v1.3, §5.4), with smooth scroll that jumps when the visitor prefers reduced motion.
7. **Phone row** uses `sms:+15144154887` instead of `tel:` (copy v1.3).
8. **vCard phone:** `TEL;TYPE=CELL` instead of `TYPE=WORK,VOICE` (§5.11).
9. **Validator** built in step 9 instead of step 10 (the form needed it).
10. **New key `confirm.backAfterSuccess`** (copy v1.4): "Back to the page" / "Revenir à la page" / "Volver a la página" after a successful send. `confirm.back` is used before it.
11. **Honeypot field** is `carte_hp`, not `company` (§5.10). Browsers autofill `company`, so a real visitor could fill it without knowing and be silently dropped.
12. **Timing threshold** is 1000 ms, not 3000 ms (§5.10). The timer starts when the confirmation view mounts, and an autofilled submit takes about 2 s.
13. **API test location:** `src/__tests__/api/carte-request.test.ts`, not `src/pages/api/` (§6). With no `pageExtensions` set, a test file under `pages/` would become an API route.
14. **Email body line:** `Newsletter label shown: none (checkbox hidden until phase 5e)`. No label is shown yet.
15. **Lint baseline:** compared against the current 65 / 76, not the spec's 115 / 110.

## Issues found (not fixed)

- **`ContactForm` honeypot** (`name="company"`): browsers autofill this name, and Chrome often ignores `autoComplete="off"`. A real inquiry could be dropped silently. Out of scope; it needs its own spec.
- **`FooterLoader` on carte pages:** its output (~0.8 KB) is still serialized in the carte RSC payload, although `SiteChrome` hides it. A server-side check (e.g. not rendering it for carte paths) would remove it.
- **Home page:** shows the EN `altText` on `/fr` and `/es` (images come from the EN original). Dangel's `altText` is empty in WordPress.
- **Dangel slug** `fashion-company-ecommerce` → `dangel-wellness`: a separate PR after this merges. It needs the 301 and the `CASE_STUDY_KEYS` update.
- **Focus observation:** one unexplained landing of focus on the hero vCard after the step-10 submit. Not reproducible (see A6). Recorded in case it shows up on a device.
- **Submit position at 375×667 in the confirmation view:** ends 15 px (EN/ES) or 32 px (FR) below the fold when the status box shows. Accepted by Mauricio.

## Mauricio's checklist (before merge / release)

- [x] **O-4 / AC-G4:** copy v1.4 approved (Mauricio, 2026-12-03).
- [ ] **AC-V3:** Android (Chrome): the vCard downloads, opens in Contacts and saves. Record whether the photo shows.
- [ ] **Desktop vCard:** in Chrome, confirm the download bar appears and the file opens in Contacts. In Firefox, record what happens (download, Contacts, or raw text).
- [ ] **AC-GA2 (preview with GA):** no GA request before "Accept analytics". After accepting, DebugView shows `carte_vcard_tap` (`placement`) and `carte_request_sent` (`has_site`). No email or URL in any parameter.
- [ ] **AC-A1 with the consent banner** at 390×844 and 375×667: "Save my contact" is fully visible above the banner.
- [ ] **AC-A3 / AC-A4:** Lighthouse mobile on `/fr/carte` (CLS 0), and axe DevTools on both views in 3 locales.
- [x] Vercel: `DISABLE_SMTP` is **not** set for Production (confirmed by Mauricio, 2026-12-03).
- [ ] **Preview end to end:** one real submit, email received at `contact@magnetomarketing.co`.
- [ ] **After merge (Path S): AC-P1–P4.**
  - Build log has no `invalid JSON (status: 202)`.
  - `curl -I` `/carte` → 200; with FR → 307 `/fr/carte`.
  - Printed-card scan with a French phone and with an English phone.
  - One production request with the newsletter ticked. The checkbox is hidden until 5e, so expect `Newsletter: no`.
- [ ] At close: update `AGENTS.md` (Current phase block, `/carte` Known-debt line).

## Proposed commits

- Step 11: `test(sitemap): assert /carte is never listed (carte AC-S2)` + `docs(report): /carte page report`. These can be one commit, `docs(carte): step 11 report and sitemap assertion`.

## Time

Agent: about 1 working day across steps 5–11 (estimated). Human: reviews after each step, the iPhone preview test, copy v1.3/v1.4 (unknown).
