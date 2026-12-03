# Spec — `/carte` business-card landing page (EN / FR-CA / ES)

- **Status:** **Approved** (rev 0.5) by Mauricio, 2026-12-02 — ready for Dev. The only open item is O-4 (copy), the
  accepted merge blocker (AC-G4). The Dev may implement with placeholder copy; the PR must not merge until O-4 is closed.
- **Author:** Architect · **Reviewed by:** Mauricio (+ Senior Architect)
- **Date:** 2026-12-02
- **Inputs:** `docs/briefs/carte-page-brief.md` (version saved 2026-12-02 23:46, 10 960 bytes); mockups `docs/design/carte/carte-page.mockup.html` and
  `docs/design/carte/carte-confirmation.mockup.html` (visual reference for brief §5: sizes, spacing, colours, copy);
  Mauricio's decisions on rev 0.1 and rev 0.2 (2026-12-02).
- **Base:** `origin/master` = `2c5058d` (#54, the temporary redirect is merged). `git diff 22f8ca9 origin/master -- src
  next.config.ts vercel.json package.json` is empty, so every code fact below holds on `master`.
- **Deadline:** live and verified in production by **Wed 2027-01-13** (Le Pitch Club).
- Brief §2 decisions are final and are not reopened.

## Revision log

- **rev 0.5 (2026-12-02)** — O-8b closed: Mauricio confirmed that the production contact form delivers email (test email
  received). A-4 holds. Status → Approved. No design change.
- **rev 0.4 (2026-12-02)**:
  - O-10 closed: both images are on disk and checked (§2.3).
  - O-7 closed: the updated brief was re-read. It differs from the earlier version only in lines 6–7 (the design
    reference). One conflict was found and resolved in favour of the later decision D-8 (§9, note B-1).
  - O-8b still open.
  - No design change.
- **rev 0.3 (2026-12-02)** — Answers to rev 0.2 §9 applied:
  - O-1, O-2, O-9: defaults accepted.
  - O-3: project cards link to their case studies.
  - O-4: copy stays the merge blocker.
  - O-5: **both GA events are built**, consent-gated (§5.12).
  - O-6: `Content-Disposition` **default `inline`**, `attachment` specified as the alternative (§5.11).
  - O-8: FR/ES live in production (Mauricio, 2026-12-02); SMTP still unconfirmed.
  - The rev 0.2 open list is replaced by §9.
- **rev 0.2 (2026-12-02)** — D-0…D-8 decided:
  - own minimal chrome;
  - detection only on bare `/carte`, no cookie, `?lang=` skips it;
  - build-time vCard per locale with photo;
  - same-page state in the URL fragment;
  - email-only form;
  - dictionaries (with short project lines);
  - no counter;
  - accepted deviations: input border `$gray-80`, URL-keyboard text field, Privacy choices link.
- **rev 0.1 (2026-12-02)** — first draft.

---

## 1. Goal

`https://www.magnetomarketing.co/carte` returns **200**. It serves a noindexed, single-column card page in EN. Phones
whose preferred language is French or Spanish get a 307 from bare `/carte` to `/fr/carte` or `/es/carte`. A switcher
link (`?lang=…`) skips detection. The page offers a vCard (the dominant action, with photo), a free "3 ideas" request
form that emails Mauricio, booking, the home page's BUILD / FIX / CARE lines and 3 linked projects. Two consent-gated
GA events measure the funnel (vCard tap, form sent). The temporary redirect is removed. The rest of the site behaves
exactly as before.

---

## 2. Evidence (facts verified 2026-12-02 at `22f8ca9`, identical code on `origin/master` `2c5058d`)

### 2.1 Routing

| Fact | Where |
|---|---|
| The middleware only rewrites. `resolveInternalPath` sends `/x` → `/en/x`; enabled `/fr/*` and `/es/*` pass through. It never reads `Accept-Language`, cookies or query params. | `src/middleware.ts:7-11`, `src/i18n/routing.ts:11-15` |
| The matcher excludes `api`, `_next`, `assets`, `robots.txt`, `sitemap.xml` and **any path containing a dot** (`.*\\..*`). A `.vcf` URL never reaches the middleware. | `src/middleware.ts:14` |
| `splitLocalePath` / `localizePath` / `switchLocalePath` are the only locale-path helpers. `splitLocalePath('/en/carte')` and `('/carte')` both give `path: '/carte'`. `switchLocalePath` drops the query string. | `src/i18n/paths.ts` |
| On `master`, `next.config.ts` `redirects()` holds exactly one rule, the temporary `/carte` 307 (`git show origin/master:next.config.ts`, lines 89-98). Next runs `redirects()` before the middleware, so while the rule exists, no middleware logic for `/carte` can run. | `next.config.ts` |
| `headers()` returns `[]` unless `NO_INDEX`/`NEXT_PUBLIC_NO_INDEX` is `'true'` (then a global `X-Robots-Tag: noindex, nofollow, noimageindex`). | `next.config.ts` |
| Without the redirect, `/carte` and `/en/x` fall into `[locale]/[...rest]` → `notFound()`. A static `carte/` folder takes precedence over the catch-all. | `src/app/[locale]/[...rest]/page.tsx` |
| Route handlers outside `[locale]` already exist for file-like URLs: `src/app/robots.txt/route.ts`, `src/app/sitemap.xml/route.ts`. There is no `src/app/layout.tsx`; the root layout is `src/app/[locale]/layout.tsx`. | `find src/app` |
| `ENABLED_LOCALES` is read only by `getEnabledLocales()`, at build time. FR and ES are live in production (Mauricio, 2026-12-02). | `src/i18n/config.ts` |

### 2.2 Layout and chrome

- `src/app/[locale]/layout.tsx` renders, for **every** route: skip link → `I18nProvider` → `ConsentProvider` (banner) →
  `EmailCollectorProvider` (booking dialog) → `Header` → `<main id="main-content">` → `FooterLoader`.
- The `Header` is a client component. On phones its `LanguageSwitcher` is **inside the hamburger menu**, so the site
  header does not meet brief §2.4 ("switcher always visible").
- The `Footer` is a server component: line · LinkedIn · Privacy Policy · **Privacy choices** (only when
  `isAnalyticsConfigured()`) · ©.
- The mockups use their own chrome: a 64 px top bar (96×35 logo + FR/EN/ES, 44 px each) and a minimal footer.
- `ConsentProvider` shows a fixed, non-modal banner at the bottom of the screen on the first visit (`ConsentBanner.scss`:
  `position: fixed`, `max-height: 50vh`, compact on phones ≤ 600 × 700). At an event, nearly every visit is a first
  visit.
- `LanguageSwitcher` props: `locales`, `currentLocale`, `label?`, `className?`. Its links are plain `<a>` built with
  `switchLocalePath(usePathname())` and carry `aria-current`.

### 2.3 Data and assets the page reuses

| Need | Existing source | Evidence |
|---|---|---|
| 3 projects + media | `getProjects(locale)` in `src/app/[locale]/projects/api.ts`: the same `GET_PROJECTS` query, mapper and WP media the home page uses (`ProjectsGrid maxProjects={3}`), sorted by `displayOrder`. | `src/app/[locale]/page.tsx`; `projects/api.test.ts:80-85`: Dangel (10) · Shamanicca (20) · Trépied (40) |
| Project slug → copy key | `CASE_STUDY_KEYS`: `fashion-company-ecommerce` → `dangel`, `trepied-trepied-ca` → `trepied`, `shamaniccas-ecommerce` → `shamanicca`. | `src/utils/page-metadata.ts:24-28` |
| Case-study links | `localizePath('/projects/<slug>', locale)`; the home cards use it already. | `ProjectsGrid/index.tsx` |
| BUILD / FIX / CARE lines | `getHomeFeaturedServices(locale)` → `serviceTitle` + `serviceTagline`. The mockup lines are exactly the FR `serviceTagline` values. | `FeaturedServices/api.ts`; `scripts/phase-5c/content/fr.json:358-371` |
| Images | `WpResponsiveImage` (client, wraps `next/image`); media from the EN original (`utils/wp-media.ts`). | `atoms/WpResponsiveImage/index.tsx:3` |
| Booking | `CalendlyButton` (variants `primary`/`secondary`/`outline`/`link`, `utmContent`). Inside `EmailCollectorProvider` it opens the site's booking dialog. | `atoms/CalendlyButton/index.tsx` |
| Analytics | `gtagEvent(action, params)` does nothing unless GA was loaded after "Accept analytics" (ADR 0007). | `src/utils/analytics.ts:147` |
| Logo | `public/assets/images/logo-magneto.svg` | `ls public/assets/images` |
| Portrait / vCard photo | The home page renders **no** portrait, so static files provided by Mauricio are used (D-8). Checked 2026-12-02 23:46: `public/assets/images/mauricio-bayuelo.webp` = WebP VP8 **480×480**, 11 396 bytes; `public/assets/images/mauricio-bayuelo-vcard.jpg` = JPEG baseline **256×256**, 3 components, 8 678 bytes (`file`, `ls -l`). Both are untracked in git; Mauricio commits them with the PR. | `HeroLoader.tsx:33-40`, `Hero/index.tsx:46` |

### 2.4 Form, email, privacy

- `src/pages/api/contact.ts` is the established form pattern: method check → honeypot `company` (silent `200`) →
  shared validator (`utils/inquiry.ts`) → `DISABLE_SMTP === '1'` dry run → nodemailer SMTP (`SMTP_*`, `EMAIL_FROM`,
  `CONTACT_RECIPIENT` falling back to `contact@magnetomarketing.co`) → contract `{ success: true, delivered?: false } |
  { success: false, code, fields? }`, with no error detail sent to the browser.
- `EMAIL_RE` in `utils/inquiry.ts:28` is not exported.
- No Brevo or Turnstile code exists in `src/`. Phase 5e is Approved but not implemented. ADR 0002 am. 1: the only path
  into the Brevo list is the unchecked checkbox through Brevo DOI.
- Privacy policy (EN canonical, `docs/content/magneto-copy-en.md:802-860`):
  - §2 covers messages sent "through a contact form", website URLs, and "page and interaction information when
    analytics … are enabled according to your privacy choice". So the two consent-gated GA events need no policy
    change.
  - §4 lists Vercel ("processes contact-form submissions") and SiteGround (email).
  - §6 requires newsletter consent to be requested separately.
  - **No policy change is needed by this spec.**
- The sitemap is a hard-coded list plus projects; `/carte` is not in it (`src/app/sitemap.xml/route.ts:12,35`).

### 2.5 Dictionaries

`Dictionary = typeof en`. `assertLocalesReady` fails `next build` when an **enabled non-EN** locale has a `[FR TODO]` /
`[ES TODO]` value, unless `ALLOW_UNTRANSLATED_LOCALES=1` (local only). **EN has no guard.** FR and ES are enabled in
production, so a leftover FR/ES TODO fails the Vercel build.

### 2.6 Styles (tokens vs. mockup values)

Tokens (`src/styles/variables.scss`): `$black #171717`, `$white`, `$primary-color #705af8`, `$gray-10…$gray-90`,
`$font-weight-black 900`, `$breakpoint-phone 600px`. Contrast measured from the mockup colours:

| Pair | Ratio | Verdict |
|---|---|---|
| white on `#705AF8` | 4.66 | ✓ |
| `#5B43E6` on `#F5F3FF` / white | 5.65 / 6.19 | ✓ (`$primary-color` on `#F5F3FF` = 4.25 ✗) |
| `$gray-90 #606060` on white (replaces `#55555F`, 7.37) | 6.29 | ✓ |
| `#CFCBE3` / `#A9A4C4` on `#171717` | 11.36 / 7.51 | ✓ |
| `#8F7DFA` ring on `#171717` | 5.53 | ✓ (decorative) |
| `#CFCBE0` input border on white | 1.58 | ✗ → **`$gray-80` (4.42), accepted** |

### 2.7 Not verifiable from here

- **The local CMS was down** (`curl http://magneto-cms-2.local/graphql` → connection refused). The Dev runs these
  read-only queries first (step 0) and pastes trimmed results into the report:
  ```graphql
  query($l:String){ projects(first:12, where:{language:$l}){ nodes{ slug title
    projectsProjectData{ displayOrder } featuredImage{ node{ sourceUrl altText mediaDetails{ width height } } } } } }
  # {"l":"en"} / {"l":"fr"} / {"l":"es"}
  query($l:String){ pages(first:1, where:{language:$l, name:"home"}){ nodes{ homeFeaturedServices{ service{ serviceTitle serviceTagline } } } } }
  ```
- `.env.local` was not read (Hard rule 3). See A-11 in §7.

---

## 3. Assumptions

- **A-2** iOS Safari shows "Create New Contact" for a `text/vcard` response served `inline`, and Android Chrome
  downloads it. Mauricio's real-device test confirms or switches to `attachment` (§5.11, AC-V3).
- **A-4** SMTP env vars are set in Vercel production and the contact form delivers there. **Confirmed** by Mauricio on
  2026-12-02 (a production contact-form test email was received; O-8b).
- **A-5** Mauricio delivers EN/ES copy, the 9 project lines, and the success and privacy lines, and approves the FR
  draft before merge (O-4).

---

## 4. Implementation order (agent-time estimates)

| # | Step | Est. |
|---|---|---|
| 0 | Branch from current `master` (`2c5058d` or later) **with the two image files present**. Run the §2.7 queries. Confirm `DISABLE_SMTP=1` with Mauricio (A-11). | 15–30 min |
| 1 | Pure routing: `isCartePath`, `pickCarteLocale`, `resolveCarteRequest` in `src/i18n/routing.ts` + tests. | 45 min–1 h |
| 2 | Middleware wiring + delete the `redirects()` block in `next.config.ts`. curl AC-R*. | 30 min |
| 3 | `SiteChrome` wrapper in the layout; `LanguageSwitcher` optional `choiceParam` + tests. | 1–1.5 h |
| 4 | Dictionaries: `carte` namespace (§5.8), FR draft values, TODO placeholders. | 45 min–1 h |
| 5 | Route server part: `carte/page.tsx` + `api.ts` + `types.ts` (projects ×3, services, noindex metadata). | 1–1.5 h |
| 6 | First screen + `Carte.scss` (mobile first, 480 px column). | 2–3 h |
| 7 | Below the fold: WHAT I DO, WORK scroll-snap list (linked cards), closing card, footer. | 1.5–2 h |
| 8 | vCard route handler + builder (with photo, `inline` default) + tests. | 1–1.5 h |
| 9 | Confirmation state (fragment) + request form + both GA events + tests. | 2–3 h |
| 10 | `pages/api/carte-request.ts` + validator + tests. | 1.5–2 h |
| 11 | Gate, curl, browser checks 375 / 768 / 1440 × EN/FR/ES, GA DebugView check, EN regression, report. | 2–3 h |

**Agent total:** ~14–19 h. **Mauricio:** copy ~2–3 h · real-device vCard test on preview ~30 min · GA DebugView check
~15 min · Path S release + production checks ~1 h.

Suggested calendar: spec approved by **12-07** → code-complete PR with placeholder copy by **12-18** → copy delivered by
**01-06** → production by **01-08** → buffer until 01-13.

---

## 5. Design

### 5.1 Route

- New `src/app/[locale]/carte/page.tsx` (server component). The layout's `generateStaticParams` prerenders it per
  enabled locale. `fetchWPGraphQL`'s `revalidate: 60` applies, as on the home page.
- **No `getPageExists('carte')` gate**, since copy is in the dictionaries and WP page 533 is not read. A CMS error only
  hides WORK / WHAT I DO (§5.5–5.6); it never causes a 404.
- `generateMetadata`: `{ ...pageMetadata(t.carte.meta), robots: { index: false, follow: true } }`. A page's `robots`
  key replaces the layout's. On previews the global `X-Robots-Tag` still applies.
- Not in `sitemap.xml` (list unchanged; a test pins it) and not in any menu.

### 5.2 Language detection (D-2: no cookie)

The middleware gets a branch **before** `resolveInternalPath`. The decision is a pure function in `routing.ts`:

```
resolveCarteRequest({ pathname, searchParams, acceptLanguage, enabled })
  → null                          // anything other than bare /carte without `lang`: existing behaviour, untouched
  | { redirectTo: string }        // 307, Cache-Control: private, no-store
```

Rules:

1. **Bare `/carte`** (the external path is exactly `/carte`) **with no `lang` query key** →
   `pickCarteLocale(Accept-Language)`. If the result is `fr` or `es` → 307 to `/fr/carte` or `/es/carte` + **the original
   query string** (`utm_*` kept). If it is `en` → `null` (normal rewrite to `/en/carte`).
2. **Bare `/carte` with a `lang` key (any value)** → `null`: detection is skipped and EN is served. The param stays in
   the URL (no strip, no extra hop), so a reload or back navigation keeps EN. The page ignores it.
3. `/fr/carte`, `/es/carte` (with or without `lang`) → `null`: never redirected.
4. Every other path → `null`. **The rest of the site is unchanged** (AC-R9). Nothing is stored: no cookie, no
   `Set-Cookie`, no web storage.

`pickCarteLocale`: parse `Accept-Language` into (tag, q); drop `q=0`; sort by q descending (stable). The first entry
whose primary subtag is `en`, `fr` or `es` **and** is enabled wins; otherwise `en`. Examples: `fr-CA,fr;q=0.9,en;q=0.8` → fr ·
`en-US,fr;q=0.8` → en · `es-MX` → es · `de-DE,es;q=0.5` → es · `de-DE` → en · missing → en.

Switcher: the carte top bar reuses `LanguageSwitcher` with a **new optional prop `choiceParam?: string`**. When it is
set, each link gets `?${choiceParam}=${locale}` (`/carte?lang=en`, `/fr/carte?lang=fr`, `/es/carte?lang=es`). Callers
without the prop (the site header) produce byte-identical output (tested).

"Sticks" (O-1, accepted): the EN choice survives reload, back/forward and sharing of that URL. A new card scan (bare
`/carte`) runs detection again.

### 5.3 Page chrome (D-1: own minimal header and footer)

- New `components/organisms/SiteChrome` (`'use client'`): `usePathname()` → if
  `isCartePath(splitLocalePath(p).path)` render `null`, else `children`. The layout wraps `<Header …/>` and
  `<FooterLoader …/>` in it. No routing change, no ADR, no props change. It works whether `usePathname` gives `/carte` or
  `/en/carte`, so SSR and the client agree (no flash).
- These stay on `/carte`: skip link (`#main-content`), `I18nProvider`, `ConsentProvider` (Law 25 banner), and
  `EmailCollectorProvider` (booking dialog).
- Accepted costs: the footer's cached CMS fetch still runs; the carte top bar and footer sit inside `<main>`, so they are
  not `banner` / `contentinfo` landmarks.

### 5.4 Page structure (mobile first; ≥ 481 px: the same column, `max-width: 480px`, centred)

```
<div class="carte">                                  // inside the layout's <main id="main-content">
  top bar (64px): next/image logo-magneto.svg 96×35 → localizePath('/') · LanguageSwitcher (choiceParam="lang",
                  className="carte__lang", label=t.header.languageSwitcher), 44×44 targets, active underlined #705AF8
  <CarteView> (client; "page" | "confirm", §5.7)
   page:
    section.carte__hero (dark card): next/image /assets/images/mauricio-bayuelo.webp 72×72 priority (ring #8F7DFA,
          object-position 50% 30%) · <h1> name · role · statement <p> · chips <ul> (languages, work) ·
          vCard link (primary, 56px, add-person svg aria-hidden)
    section.carte__offer: eyebrow · <h2> title · no-site line · button "Get my ideas" (outline, 48px) → #ideas
    CalendlyButton variant="link" (text + arrow svg aria-hidden, min-height 44) utmContent="carte_top"
    section WHAT I DO: <h2> · <ul> of 3 bordered cards (serviceTitle, serviceTagline)
    section WORK: <h2> + "Swipe →" (aria-hidden) · <ul aria-label=t.carte.work.listLabel> of linked cards ·
          "See all work" → localizePath('/projects')
    section.carte__closing (dark card): <h2> · <p> · CalendlyButton primary 52px utmContent="carte_closing" ·
          <ul> rows: mailto ("Write") · tel:+15144154887 ("Call") · vCard link ("vCard")
   confirm: §5.7
  div.carte__footer: "© Magneto" · Privacy policy (localizePath('/privacy-policy')) · <PrivacyChoicesButton/> when
          isAnalyticsConfigured()
</div>
```

- There is one `<h1>` (the name). Every image uses `next/image` with explicit dimensions. The portrait (480×480 source,
  rendered 72×72) and logo use `priority`, so the first screen has **no layout shift**.
- Contact constants (`CARTE_CONTACT`: name, org, email, E.164 phone, site URL) live in
  `src/app/[locale]/carte/contact.ts`, used by both the page and the vCard. The displayed phone format is dictionary copy.

### 5.5 WORK list (O-2, O-3 decided)

- Data: `(await getProjects(locale)).slice(0, 3)`. The home page's query and WP media; no new image files.
- Each `<li>` holds **one link** to `localizePath('/projects/<slug>', locale)` that wraps a `WpResponsiveImage` 280×175
  (16:10, `object-fit: cover`, `object-position: top`, 14 px radius), an `<h3>` title and the one-line text
  `t.carte.work.lines[CASE_STUDY_KEYS[slug]]` (D-6b). The CMS `cardDescription` is **not** used. The link's accessible
  name is the title (the image alt is decorative inside the link only if it repeats the title; otherwise it stays as
  below).
- A project whose slug has no key renders **title only, with no text line** (O-2).
- Native `overflow-x: auto; scroll-snap-type: x mandatory`, items `flex: 0 0 280px; scroll-snap-align: start`,
  `scroll-padding-inline: 20px`, so the next card peeks. No library, no autoplay, no JS. The card links are focusable,
  so keyboard users can scroll the list (axe `scrollable-region-focusable`).
- Alt text: the CMS `altText` if it is not empty, else `format(t.carte.work.imageAlt, { title })`.
- Empty or error: section not rendered, `console.error` logged.

### 5.6 WHAT I DO

`getHomeFeaturedServices(locale)` → rows with a non-empty `serviceTitle` → title + `serviceTagline`. Only the data loader
is reused. The section is hidden on 0 rows or an error.

### 5.7 vCard tap → confirmation state (D-4: same page, URL fragment)

Two fragment tokens:

- **`#saved`**: entered from a vCard link; the confirm view **with** the status box.
- **`#ideas`**: entered from "Get my ideas"; the confirm view **without** the status box.

The fragment is never sent to the server, so the middleware, detection and static HTML are untouched;
`history.replaceState` to it triggers no request. No cookies, no web storage.

- The vCard control is a real link `<a href="/vcard/mauricio-bayuelo-<locale>.vcf">` **without** the `download`
  attribute. `onClick` does **not** `preventDefault`. It:
  1. sets the view to confirm (`fromVcard = true`);
  2. calls `history.replaceState(null, '', '#saved')`;
  3. fires the GA event `carte_vcard_tap` (§5.12).

  The browser starts the vCard request at the same time, so the state never waits for the save. Without JS the link
  still works.
- On mount, and on `hashchange`, `#saved` / `#ideas` select the matching view. Reload restores the state. On reload,
  the static HTML briefly shows the page view before the client switches (accepted).
- No element may have `id="saved"` or `id="ideas"`.
- "No thanks, back to the page" (a link-styled `<button>`) → page view, `replaceState` to the URL without fragment, and
  focus back on the control that opened the state.
- Focus on entering confirm: the `<h2>` (`tabIndex={-1}`). The status box is `role="status"`. `scrollTo(0, 0)`,
  not smooth.
- The closing card's vCard row behaves the same way (and fires the same event).
- If the URL has `?lang=en`, it is kept (`replaceState` changes only the fragment).

### 5.8 Dictionary keys (`carte` namespace in `en.ts` / `fr.ts` / `es.ts`)

FR values = the mockup drafts (listed as drafts until Mauricio approves them). EN values = `'[EN TODO] …'` and
ES = `'[ES TODO] …'` until Mauricio delivers them; **merge is blocked** until no carte key holds a TODO (AC-G4). The Dev
does not translate (Hard rule 4).

```
carte.meta.{title, description}
carte.portraitAlt
carte.role                   // "Fondateur de Magneto · Montréal"
carte.statement
carte.chips.{languages, work}
carte.saveContact
carte.offer.{eyebrow, title, noSite, cta}
carte.bookCall
carte.services.heading
carte.work.{heading, swipeHint, listLabel, seeAll, imageAlt}
carte.work.lines.{dangel, trepied, shamanicca}   // Shamanicca's line says it is Magneto's own project in every locale
carte.closing.{title, body, bookCall, emailAction, phoneDisplay, phoneAction, vcardLabel, vcardAction}
carte.footer.copyright
carte.confirm.{statusTitle, statusBody, title, back}
carte.form.{websiteLabel, websitePlaceholder, noSiteLabel, emailLabel, emailPlaceholder, newsletterLabel,
            privacyLine, privacyLinkText, submit, submitting, successTitle, successBody,
            errors.{website, email, generic, network}}
carte.vcard.{title, note}
```

The switcher label reuses `header.languageSwitcher`. "Mauricio Bayuelo" and "Magneto" are in `CARTE_CONTACT`.

### 5.9 Styles

- One stylesheet, `src/app/[locale]/carte/Carte.scss` (BEM `carte__*`). It uses tokens where they exist (`$black`,
  `$white`, `$primary-color`, `$font-weight-black`, `$gray-90` muted text, `$gray-80` input borders) and the existing
  `btn` classes where a modifier can reach the mockup geometry.
- Mockup values with no token are declared once at the top of `Carte.scss`, each with its measured contrast in a comment:
  `#5B43E6`, `#F5F3FF` / `#E4DFFD`, `#CFCBE3`, `#A9A4C4`, `#E6E3F5`, `#8F7DFA` / `#A797FF`, `#E8E8EE`, plus the hero glow
  gradients. No new global tokens.
- **Accepted deviations from the mockups:**
  1. Input border `$gray-80` 1.5 px, focus `$primary-color`.
  2. Website field `type="text"` + `inputMode="url"` + `autoComplete="url"`; the form has `noValidate` and is
     validated on the server.
  3. The footer adds **Privacy choices** when GA is configured.

  The language group keeps `LanguageSwitcher`'s `role="group"` (no visual change).
- Visible focus on every control (on dark cards: `outline: 2px solid $primary-color; outline-offset: 2px`). Touch
  targets ≥ 44 px.

### 5.10 Request form and backend (D-5: email only)

Client `CarteRequestForm` (in `src/app/[locale]/carte/`), following `ContactForm`:

- Fields: website (`<label>`, 52 px) · checkbox "No site yet" (ticking it disables and clears the website field and
  makes it optional) · email (52 px) · **separate, unchecked** newsletter checkbox · privacy line with a link to
  `localizePath('/privacy-policy')` · submit (56 px). Honeypot `company` (hidden, `tabIndex={-1}`, `autoComplete="off"`).
  `startedAt = Date.now()` on mount; the client sends `elapsedMs`.
- Validator `src/utils/carte-request.ts` → `validateCarteRequest(input)`, shared by client and server:
  - `email`: required, ≤ 254, `EMAIL_RE` (now exported from `utils/inquiry.ts`).
  - `website`: required unless `noSite`, trimmed, 1–2048 characters, no whitespace, no scheme required.
  - `noSite`, `newsletter`: strict booleans.
  - `locale`: `isLocale` else `en`.
  - Field codes are returned in form order.
- States:
  - **Loading:** the button is disabled with "submitting"; `aria-busy` on the form.
  - **Field errors:** inline, with `aria-invalid` / `aria-describedby`, and focus on the first invalid field.
  - **Network or delivery error:** `role="alert"`, values kept, retry possible.
  - **Success:** the form is replaced by a `role="status"` block that receives focus, and the GA event
    `carte_request_sent` fires (§5.12).
- `src/pages/api/carte-request.ts`:
  1. `POST` only, else 405.
  2. Honeypot filled, or `elapsedMs` missing, non-numeric or `< 3000` → **200 `{ success: true }`**, nothing sent,
     `console.warn` without PII. (The client never sends these, so the silent drop does not inflate the GA event from
     real visitors.)
  3. Invalid → 400 `{ success: false, code: 'validation', fields }`.
  4. `DISABLE_SMTP === '1'` → 200 `{ success: true, delivered: false }`.
  5. One email to `CONTACT_RECIPIENT || 'contact@magnetomarketing.co'` with the same SMTP env vars as `/api/contact`,
     `replyTo` = the visitor, CR/LF stripped from the subject (`Carte request — 3 ideas` / `— first-site essentials`).
     Body (HTML-escaped): email · website or "No site yet" · **`Newsletter: YES (box ticked)` / `Newsletter: no`** · page
     locale · ISO timestamp · the newsletter label text shown. Failure → 500 `{ code: 'delivery' }`.
  - `src/pages/api/contact.ts` is **not** changed (the transport setup is duplicated on purpose).
  - No new env var, no secret in the repo.
  - **Operational rule (Mauricio):** emails with `Newsletter: YES` are **not** added to Brevo by hand; they wait for 5e's
    DOI flow.
  - Known limit: no rate limit without a store, and `elapsedMs` can be faked by a script. Accepted for a QR-only page.

### 5.11 vCard (D-3, D-8, O-6)

- Route handler `src/app/vcard/[file]/route.ts`: `generateStaticParams` → `mauricio-bayuelo-<locale>.vcf` for each
  **enabled** locale; `dynamic = 'force-static'`; unknown file → 404. It is built at build time and served from the CDN.
  The dotted path bypasses the middleware, and the static `vcard` segment wins over `[locale]`.
- Pure builder `buildVCard(locale, photoBase64)` in `src/app/vcard/[file]/vcard.ts`:
  - `BEGIN:VCARD`, `VERSION:3.0`, `N:Bayuelo;Mauricio;;;`, `FN:Mauricio Bayuelo`, `ORG:Magneto`,
    `TITLE:<t.carte.vcard.title>`, `EMAIL;TYPE=INTERNET,WORK:contact@magnetomarketing.co`,
    `TEL;TYPE=WORK,VOICE:+15144154887`, `URL:https://www.magnetomarketing.co`, `NOTE:<t.carte.vcard.note>`,
    `PHOTO;ENCODING=b;TYPE=JPEG:<base64>`, `END:VCARD`.
  - CRLF endings; TEXT escaping of `\` `,` `;` and newlines; folding at 75 **octets** (UTF-8-safe; base64 folded the same
    way). Unit-tested.
- Photo: the route reads `public/assets/images/mauricio-bayuelo-vcard.jpg` **at build time** (`fs` from `process.cwd()`;
  fine because the route is force-static). 8 678 bytes of JPEG → ~11.6 KB of base64, so the `.vcf` is ~12 KB. If the file is missing, **the build fails** with a
  clear message.
- **`Content-Disposition` (O-6):** one exported constant, `VCARD_DISPOSITION`, with two specified values:

  | Value | Header | When |
  |---|---|---|
  | **`inline` (default)** | `Content-Disposition: inline; filename="Mauricio-Bayuelo.vcf"` | Ships first. Expected: iOS Safari opens the contact sheet ("Create New Contact"); Android Chrome cannot render `text/vcard`, so it downloads the file. |
  | `attachment` (alternative) | `Content-Disposition: attachment; filename="Mauricio-Bayuelo.vcf"` | Used only if Mauricio's real-iPhone test (AC-V3) shows that `inline` does not open the contact sheet, or that Android does not download. Switching is a one-line change + rebuild; the Dev records the result in the report. |

  Both values: `Content-Type: text/vcard; charset=utf-8`, `Cache-Control: public, max-age=0, must-revalidate`.
- This is a file-like route handler like `robots.txt` / `sitemap.xml`, not an API route.

### 5.12 Measurement (D-7: no counter; O-5: two GA events)

- No counter, no new script, no dependency. Every `/carte*` view is a GA page view for visitors who accept analytics.
  The old `utm_source=business-card` visits stop when the redirect goes, so filter by **page path**.
- **Two funnel events (built), through the existing `gtagEvent`**. Nothing is sent without "Accept analytics":
  `gtagEvent` does nothing until GA was loaded after consent (ADR 0007). No new consent logic, no queue, no retry.

  | Event | Fires when | Params |
  |---|---|---|
  | `carte_vcard_tap` | Click on any vCard link (hero button or closing-card row), in the same handler that sets `#saved`. | `{ locale, placement: 'hero' \| 'closing' }` |
  | `carte_request_sent` | The API responds `200 { success: true }` and the success block renders. Not fired on validation, network or delivery errors. | `{ locale, has_site: boolean, newsletter: boolean }` |

  - **No PII** in params: no email, no website URL.
  - In the local dry run (`delivered: false`) the event still fires, because the client cannot tell. This doesn't
    matter, since GA is not configured locally (empty `NEXT_PUBLIC_GA_ID`).
- Event names are constants in `src/app/[locale]/carte/analytics.ts`, so they are greppable and tested. In GA4,
  Mauricio may mark them as key events (a GA admin action, outside the code).
- Policy: covered by §2 "page and interaction information when analytics … are enabled according to your privacy
  choice". No edit.

---

## 6. Files the Dev may touch

| Path | Change |
|---|---|
| `next.config.ts` | **Delete** the whole `redirects()` block (it holds only the temporary rule). Nothing else. |
| `src/middleware.ts` | Before the existing logic: apply `resolveCarteRequest` (reads `accept-language` and `searchParams`). Otherwise unchanged. The matcher is unchanged. No cookies. |
| `src/i18n/routing.ts`, `src/i18n/routing.test.ts` | `CARTE_PATH`, `CARTE_CHOICE_PARAM = 'lang'`, `isCartePath`, `pickCarteLocale`, `resolveCarteRequest` + tests. `resolveInternalPath` is unchanged. |
| `src/components/molecules/LanguageSwitcher/index.tsx`, `types.ts`, `LanguageSwitcher.test.tsx` | Optional `choiceParam?: string`, with a test that output without it is unchanged. |
| `src/components/organisms/SiteChrome/index.tsx`, `SiteChrome.test.tsx` | New. |
| `src/components/organisms/index.ts` | Export `SiteChrome` only if the layout imports it from the barrel. |
| `src/app/[locale]/layout.tsx` | Wrap `<Header/>` and `<FooterLoader/>` in `<SiteChrome>`. Nothing else. |
| `src/app/[locale]/carte/page.tsx`, `api.ts`, `types.ts`, `contact.ts`, `analytics.ts`, `Carte.scss`, `CarteView.tsx`, `CarteRequestForm.tsx`, `page.test.tsx`, `api.test.ts`, `CarteView.test.tsx`, `CarteRequestForm.test.tsx` | New route. |
| `src/app/vcard/[file]/route.ts`, `vcard.ts`, `vcard.test.ts` | New. |
| `src/pages/api/carte-request.ts`, `src/pages/api/carte-request.test.ts` | New. |
| `src/utils/carte-request.ts`, `src/utils/carte-request.test.ts` | New validator. |
| `src/utils/inquiry.ts` | Add `export` to `EMAIL_RE` only. |
| `src/i18n/dictionaries/en.ts`, `fr.ts`, `es.ts` (+ `en.test.ts` only if key parity requires it) | `carte` namespace. |
| `src/app/sitemap.xml/route.test.ts` | One assertion: no `/carte` URL. |
| `src/app/[locale]/[...rest]/page.tsx` | Comment only: drop `/carte` from the list of caught paths. |
| `docs/reports/carte-page.md` | The report. |
| **Mauricio's files (read-only for the Dev):** `public/assets/images/mauricio-bayuelo.webp`, `public/assets/images/mauricio-bayuelo-vcard.jpg` | Must be on the branch before step 0. The Dev must not create, edit or replace image files. |

Anything else is out of scope. In particular, these do not change: `Header`, `Footer`, `ConsentBanner`, `contact.ts`,
`utils/analytics.ts`, `next.config.ts` `headers()`/`images`, `sitemap.xml/route.ts`, `.env.local.example`,
`package.json`, WordPress, and the privacy policy.

---

## 7. Out of scope

- The "free AI-made sample homepage"; Brevo / DOI / Turnstile (5e); any WP Admin change (page 533 is untouched and
  unused); privacy-policy edits (none needed); `AGENTS.md` updates (Mauricio at close: the `/carte` Known-debt line, the
  "Current phase" block); global tokens; refactoring `contact.ts`; a visit counter; GA admin configuration (key events);
  the Vercel plan question; hreflang/canonical (Phase 7).
- **A-11 (process, O-9 accepted):** before any POST of a **valid** payload to `/api/carte-request`, the Dev asks Mauricio
  to confirm `.env.local` targets the local CMS and has `DISABLE_SMTP=1`, plus empty `NEXT_PUBLIC_GA_ID` (Hard rules
  1–3). Until then, the Dev tests only 405, 400, honeypot and timing responses, and mocked-transport unit tests.

---

## 8. Acceptance criteria

Local: `next build && next start -p 3100` (own PID, per AGENTS.md), `ENABLED_LOCALES=en,fr,es`,
`ALLOW_UNTRANSLATED_LOCALES=1` while placeholders remain.

**Gate**
- [ ] **AC-G1** `npm run lint`: no new errors or warnings vs. the baseline (115 / 110); the counts go in the report.
- [ ] **AC-G2** `npm run typecheck` and `npm test -- --run` pass. New tests cover:
  - `pickCarteLocale` and `resolveCarteRequest`;
  - `buildVCard` (CRLF, escaping, 75-octet folding with accents and base64);
  - `validateCarteRequest`;
  - the API handler (405 / 400 / honeypot / timing / `DISABLE_SMTP` / `Newsletter: YES|no` via a mocked transport);
  - `LanguageSwitcher.choiceParam` and `SiteChrome`;
  - the `CarteView` fragment states;
  - the GA events: `gtagEvent` mocked, called with `carte_vcard_tap` + `placement` on each vCard link; called with
    `carte_request_sent` only on a success response; never with an email or URL in params.
- [ ] **AC-G3** `npm run build` passes; the build log has no `invalid JSON (status: 202)`; the output lists
  `/[locale]/carte` for en, fr, es and `/vcard/[file]` for 3 files. A build without `mauricio-bayuelo-vcard.jpg` fails
  with a clear message (checked once by temporarily renaming the file locally, then restoring it).
- [ ] **AC-G4 (merge blocker, O-4)** `grep -n "TODO]" src/i18n/dictionaries/{en,fr,es}.ts` → no line inside the `carte`
  namespace, and Mauricio has approved the FR values.

**Routing** (curl sends no `Accept-Language` unless given)
- [ ] **AC-R1** `curl -sI localhost:3100/carte` → `200`; `grep -n "redirects\|/carte" next.config.ts` → nothing.
- [ ] **AC-R2** `-H 'Accept-Language: fr-CA,fr;q=0.9,en;q=0.8'` → `307`, `location: /fr/carte`, `cache-control`
  contains `no-store`, **no `set-cookie`**.
- [ ] **AC-R3** `es-MX,es;q=0.9` → `307` `/es/carte`. `en-US,fr;q=0.8` → `200`. `de-DE` → `200`. `de-DE,es;q=0.5` →
  `307` `/es/carte`.
- [ ] **AC-R4** `/carte?utm_source=x&utm_medium=y` with FR → `location: /fr/carte?utm_source=x&utm_medium=y`.
- [ ] **AC-R5** `/carte?lang=en` with FR → `200` (no redirect, no `set-cookie`). `/carte?lang=` (empty) with FR → `200`.
- [ ] **AC-R6** `/fr/carte`, `/es/carte`, `/fr/carte?lang=fr` with `Accept-Language: en` → `200`.
- [ ] **AC-R7** `/carte/` → `308` → `/carte`. `/en/carte` → `404`.
- [ ] **AC-R8** No carte URL sets a cookie: `curl -sI … | grep -ci set-cookie` → `0` for AC-R1…R6.
- [ ] **AC-R9 (rest of site unchanged)** With `Accept-Language: fr`: `/`, `/services`, `/contact`,
  `/projects/trepied-trepied-ca` → `200`, no `location`. `/fr/services` with `Accept-Language: es` → `200`.
  `/does-not-exist` → `404`.

**SEO**
- [ ] **AC-S1** `curl -s localhost:3100/carte | grep -o '<meta name="robots"[^>]*>'` → `noindex, follow`; the same for
  `/fr/carte` and `/es/carte`.
- [ ] **AC-S2** `curl -s localhost:3100/sitemap.xml | grep -c carte` → `0` (plus the unit test).

**vCard**
- [ ] **AC-V1** `curl -sI localhost:3100/vcard/mauricio-bayuelo-fr.vcf` → `200`, `content-type: text/vcard;
  charset=utf-8`, **`content-disposition: inline; filename="Mauricio-Bayuelo.vcf"`**; `/vcard/nope.vcf` → `404`.
- [ ] **AC-V2** The body has CRLF endings, `VERSION:3.0`, no line longer than 75 octets (excluding CRLF), FR TITLE and
  NOTE from the dictionary, and a `PHOTO;ENCODING=b;TYPE=JPEG:` line. Size ≈ 10–14 KB.
- [ ] **AC-V3 (Mauricio, Vercel preview, decides O-6)** On a **real iPhone** (Safari) and a **real Android** (Chrome), with
  `inline`:
  - Tapping "Save my contact" shows the confirmation state immediately.
  - iPhone: "Create New Contact" saves name, Magneto, title, email, phone, website, note and the photo.
  - Android: the file downloads, opens in Contacts and saves (photo display depends on the contacts app; record it).
  - If either fails, the Dev switches `VCARD_DISPOSITION` to `attachment`, and Mauricio retests both phones. The report
    records the final value and the observed behaviour on both phones.

**Form** (valid sends only after A-11)
- [ ] **AC-F1** Valid payload → success block (`role="status"`, focused); server log `DISABLE_SMTP=1 … not delivered`.
- [ ] **AC-F2** Empty or bad email, or empty website without "No site yet" → inline errors, `aria-invalid`, focus on the
  first invalid field, no request (client); `400` with `fields` (curl).
- [ ] **AC-F3** Honeypot filled → `200 {"success":true}`, transport not called. `elapsedMs: 500` → the same.
- [ ] **AC-F4** Newsletter unchecked on load; the mail body says `Newsletter: no` unless the box was ticked (mocked
  transport test).
- [ ] **AC-F5** Offline (DevTools) → `role="alert"`, values kept, and the retry succeeds once back online; no
  `carte_request_sent` call on the failed attempt (unit test).

**Browser** (375 / 768 / 1440 × `/carte`, `/fr/carte`, `/es/carte`, both views)
- [ ] **AC-A1** At 390×844 with the consent banner dismissed: the top bar, dark card, offer card and "Book a call" are above
  the fold in all 3 locales. With the banner showing, "Save my contact" is fully visible above it at 390×844 and
  375×667.
- [ ] **AC-A2** No site header or footer on carte routes. The switcher is visible without any interaction. The active
  locale is underlined with `aria-current`. Switcher hrefs are `/carte?lang=en`, `/fr/carte?lang=fr`,
  `/es/carte?lang=es`. Targets ≥ 44×44 px.
- [ ] **AC-A3** Lighthouse mobile on `/fr/carte`: CLS = 0; no plain `<img>` in the carte DOM.
- [ ] **AC-A4** axe DevTools: 0 violations, both views, 3 locales. `<html lang>` en / fr-CA / es. One `<h1>`. The WORK
  list is a labelled `<ul>`, reachable with Tab.
- [ ] **AC-A5** The carousel snaps card by card, with the next card peeking at 375 px. No autoplay. Each card is one link
  to `/projects/<slug>` (locale-prefixed on FR/ES) and opens the case study.
- [ ] **AC-A6** vCard tap → status box + form, focus on the heading, URL ends with `#saved`; reload → the same view.
  "Get my ideas" → `#ideas`, form without the status box. "No thanks" → page view, no fragment, focus back on the
  original control. `localStorage`, `sessionStorage` and `document.cookie` are unchanged by these actions.
- [ ] **AC-A7** With a French browser on `/fr/carte`, tap EN → `/carte?lang=en`, EN content; reload → still EN. Open bare
  `/carte` → `/fr/carte` (detection runs again; O-1 accepted).
- [ ] **AC-A8** Both "Book a call" controls open the booking dialog; Calendly `utm_content` = `carte_top` /
  `carte_closing`.

**Analytics (O-5)**
- [ ] **AC-GA1 (local, no GA configured)** DevTools Network while tapping the vCard link and sending the form: no request to
  `googletagmanager.com` or `google-analytics.com`.
- [ ] **AC-GA2 (Mauricio, Vercel preview with GA configured, or production after Path S)**
  - **Before** "Accept analytics": the vCard tap and form send produce no GA request.
  - **After** accepting: GA4 DebugView / Realtime shows `carte_vcard_tap` (with `placement`) and `carte_request_sent`
    (with `has_site`, `newsletter`).
  - No email or URL appears in any event parameter.

**EN and the rest of the site unchanged**
- [ ] **AC-E1** `/`, `/services`, `/packages`, `/projects`, `/about-magneto`, `/contact`, `/privacy-policy`, `/fr`, `/es`
  at 375 / 768 / 1440: header (including the mobile menu with switcher) and footer identical to before (before/after
  screenshots). The 404 page still shows its header and footer after hydration.

**Production (Mauricio, Path S)**
- [ ] **AC-P1** Build log: no `invalid JSON (status: 202)`.
- [ ] **AC-P2** `curl -I https://www.magnetomarketing.co/carte` → **`200`**.
  `curl -I -H 'Accept-Language: fr-CA,fr;q=0.9' https://www.magnetomarketing.co/carte` → `307` `/fr/carte`.
- [ ] **AC-P3** Scan a printed card with a French phone → `/fr/carte`; with an English phone → `/carte`.
- [ ] **AC-P4** One real request from production with the newsletter ticked reaches `contact@magnetomarketing.co` and
  shows `Newsletter: YES`.
- **Rollback:** Vercel Instant Rollback restores the previous deployment, including the temporary redirect. Hobby
  rollback limits apply (runbook R-18).

---

## 9. Decisions

### Decided (2026-12-02, Mauricio)

| ID | Decision |
|---|---|
| D-0 | Redirect merged (#54, `2c5058d`); this branch starts from that `master`. |
| D-1 | Own minimal header and footer on `/carte`, through the `SiteChrome` wrapper (no route groups, no ADR). |
| D-2 | Detection only on bare `/carte`; **no cookie**; `?lang=` on switcher links skips detection. |
| D-3 | One vCard per locale, generated at build time by a route handler. |
| D-4 | Same-page state in the URL **fragment**: `#saved` / `#ideas`. No cookies, no web storage. |
| D-5 | Email only for 01-13. No manual Brevo adds until 5e. |
| D-6 | Copy in the dictionaries. |
| D-6b | Short one-line project texts in the dictionaries (3 × 3). |
| D-7 | No counter. |
| D-8 | Photo embedded in the vCard; page portrait 480×480 WebP. |
| O-1 | A switcher choice sticks per URL; a new scan runs detection again. |
| O-2 | A project without a line shows its title only. |
| O-3 | Each project card links to its case study. |
| O-5 | Build `carte_vcard_tap` and `carte_request_sent`, consent-gated through `gtagEvent`. |
| O-6 | `Content-Disposition` default `inline`; `attachment` if the real-iPhone/Android test requires it. |
| O-8a | FR and ES are live in production (verified by Mauricio 2026-12-02). |
| O-9 | The Dev runs the CMS queries and gets the `DISABLE_SMTP=1` confirmation at step 0. |
| O-8b | Closed: the production contact form delivers email (Mauricio's test, 2026-12-02). D-5 stands. |
| O-10 | Closed: both images are on disk with the specified sizes (§2.3). |
| O-7 | Closed: the updated brief was re-read (23:46). Only lines 6–7 changed. See B-1. |
| — | Accepted deviations: input border `$gray-80`, text field with URL keyboard, Privacy choices link. |

No ADR is needed for this spec.

**Brief vs. later decisions (the decisions win; no action needed unless Mauricio says otherwise):**
- **B-1** Brief line 7 says the real assets are the logo and "the WordPress media library (portrait, project
  screenshots)". The **portrait** comes from the static files of D-8, because WordPress has no portrait the home page
  uses (§2.3) and Mauricio chose and added the files afterwards. **Project screenshots** do come from WordPress, as the brief says.
- **B-2** Brief §6 says "reuse the home page's … project texts". This is superseded by D-6b (short one-line texts in the
  dictionaries). BUILD / FIX / CARE still reuse the home page's `serviceTagline` from WordPress, as the brief says.

### Still open

| ID | Item | What closes it |
|---|---|---|
| **O-4** | Copy: FR approval, EN and ES for every `carte.*` key, the 9 project lines, privacy line, success and error texts, meta, vCard title and note. | **Accepted merge blocker** (AC-G4); does not block approval. |

---

## 10. Estimate

- **Agent:** ~14–19 h (steps 0–11, §4); the two GA events add ~30 min inside steps 9 and 11.
- **Mauricio:** copy ~2–3 h · real-device vCard test on preview ~30 min (+ ~15 min retest if it switches to
  `attachment`) · GA DebugView check ~15 min · Path S release and production checks ~1 h. No policy edits.
