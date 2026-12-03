# Brief — `/carte` business-card landing page (input for the Architect)

- **Author:** Mauricio (decisions) · drafted with Claude, 2026-12-02
- **Status:** Brief, not a spec. The Architect turns this into `docs/specs/carte-page.md` for approval.
- **Deadline:** live and verified in production by **Wed 2027-01-13** (Le Pitch Club, French-speaking event).
- **Design mockup:** https://claude.ai/artifact/GzLrd4ufTVLWCWVuLwnUaD, page "Design C+" (agents cannot open it).
- **Design reference for agents:** `docs/design/carte/carte-page.mockup.html` and `docs/design/carte/carte-confirmation.mockup.html`. They are exported from the mockup, with exact sizes, spacing, colours and copy written as inline styles. They are a **reference, not code to copy**: they use a mockup runtime (`support.js`, `<x-dc>`), and their `/_blob/...` image URLs do not resolve. The real assets are `public/assets/images/logo-magneto.svg` and the WordPress media library (portrait, project screenshots). Rebuild the page with the site's own components and tokens.

## 1. Context

- The business cards are already printed. Their QR code encodes exactly `https://www.magnetomarketing.co/carte`, with no UTM parameters.
- Today `/carte` is a **temporary 307 redirect** to `/?utm_source=business-card&utm_medium=qr&utm_campaign=carte` (`next.config.ts`, spec `docs/specs/carte-temp-redirect.md`). The PR that ships this page **must remove that rule**.
- `/carte` is linked from nowhere else, so **every visit is one card scan**. That is how networking is measured.
- Who visits:
  1. **At the event:** standing, on a phone, about 30 seconds, with Mauricio in front of them.
  2. **Days later:** "who was this person?"

  The first screen must answer three things: who he is, what Magneto does, and what to do next.

## 2. Decisions already taken (do not reopen)

1. **Primary action: "Save my contact"** (vCard). It is the only dominant button.
2. **Concrete offer**, shown on the page and again on the screen after the vCard tap:
   - People who have a site get **3 concrete ideas** to improve it.
   - People who do not have a site get **the essential elements their first site needs**.
   - Delivered by email within **5 business days**, free of charge.
3. **Call booking** is a secondary link near the top and a full button lower on the page.
4. **One QR code for every language.** `/carte` detects the phone's language and goes to `/fr/carte` or `/es/carte`. English stays at `/carte`, with no prefix. A FR / EN / ES switcher is always visible. A language picker is never the first screen.
5. **`noindex, follow`.** The page is not in `sitemap.xml` and not in any menu.
6. **Form:** two fields (website URL, with a "no site yet" checkbox, and email). There is a **separate, unchecked** newsletter checkbox and a line for the privacy notice.
7. **Contact details** for the page and the vCard: `contact@magnetomarketing.co` · `+1 514 415 4887` · `https://www.magnetomarketing.co`.

## 3. Known facts about the repo (verified 2026-12-02)

- The default branch is `master`. The Dev cannot commit; Mauricio commits, pushes, opens the PR and merges. Production is published with **Path S** (the production deployment is held, verified, then promoted without a rebuild).
- Routing is **custom code** in `src/middleware.ts` and `src/i18n/routing.ts`. English has no prefix; `/fr` and `/es` are prefixed. A route that does not exist falls into `[locale]/[...rest]` → `notFound()`.
- **The middleware never reads `Accept-Language`.** `resolveInternalPath` only rewrites `/x` → `/en/x`. Language detection for `/carte` is therefore **new work**.
- WordPress page 533 (`carte`) exists. It is published, English only, with an empty body, no ACF group and no featured image.
- GA4 property `G-N2YZ6SG2WM` loads **only after "Accept analytics"** (Quebec's Law 25). It records the first page view after consent; this was verified on a phone on 2026-12-02. The published privacy policy names only GA.
- SiteGround's anti-bot block can break builds: two Vercel IPs are allow-listed, with a limit of 5. Search every build log for `invalid JSON (status: 202)`.

## 4. Scope for the spec

1. A route that serves `/carte`, `/fr/carte` and `/es/carte` and reuses the site's existing layout, components and styles. **No new UI library** and no static microsite.
2. **Language detection, limited to `/carte`.** When `Accept-Language` prefers `fr` or `es`, redirect `/carte` to `/fr/carte` or `/es/carte` (307) and keep any query string. The switcher must still work, so an explicit choice has to win over detection. The Architect proposes how (for example a cookie or the referrer); this must not change how the rest of the site behaves.
3. **vCard:** a `.vcf` file served by the app (a route handler or a static file) in vCard 3.0, which is the most widely supported version. It contains name, Magneto, title, email, phone, website and a one-line description; a photo is optional. Tapping the button must show the confirmation state **without waiting** to learn whether the contact was saved, because the page cannot know that.
4. **Confirmation state** after the vCard tap: a status message, the offer and the form. It can be a state on the same page or a sub-route; the Architect decides.
5. **Form backend.** The Architect proposes where submissions go: an email to `contact@magnetomarketing.co`, Brevo, or both. Requirements:
   - server-side validation;
   - spam protection with no CAPTCHA, for example a honeypot plus a time check;
   - loading, success and error states;
   - the newsletter opt-in recorded only when its box is ticked.

   **No secrets in the repo**: use Vercel environment variables, and Mauricio sets them.
6. **Projects carousel:** the same projects and media the home page already uses, from the same WPGraphQL query, limited to 3. On mobile it is a horizontal, native scroll-snap list with the next card peeking. No library and no autoplay. It must work with a screen reader (a list with labels).
7. **Copy source:** the Architect recommends either the code dictionaries or ACF on page 533. Mauricio leans towards the **dictionaries**, because the text is short and rarely changes. Projects and images always come from WordPress.
8. **Measurement:** recommend whether to add a **cookieless visit counter** for `/carte`, and check it against the privacy policy in all three languages. Also check the Vercel Hobby plan terms for commercial use before proposing Vercel Web Analytics. Report only; nothing gets enabled without approval.
9. **Remove the temporary redirect** in the same PR. After deployment, `curl -I https://www.magnetomarketing.co/carte` must return `200`.
10. Release requirements: semantic HTML, WCAG AA contrast, touch targets of at least 44 px, `next/image` for every image, and no layout shift on the first screen.

**Out of scope:** the "free AI-made sample homepage" idea; anything in WP Admin unless the copy goes to ACF; changes to the rest of the site.

## 5. Layout and styles (mobile first; desktop is the same column, centred, max width about 480 px)

Tokens taken from production: primary `#705AF8` (white text on it measures 4.67:1); text `#171717`; dark card `#171717` with an 18 px radius; DM Sans with 900-weight headings; body text 15–16 px. Prefer the site's existing tokens and components over these raw values.

**First screen (everything above the fold on an iPhone, 844 px):**
1. Header: the real `logo-magneto.svg` on the left; FR / EN / ES on the right (the active one underlined in `#705AF8`, each 44 px).
2. Dark card (subtle purple and blue glow, as in the home hero):
   - 72 px round photo with a `#8F7DFA` ring, then "Mauricio Bayuelo" (24 px / 900) and "Founder of Magneto · Montréal" (14 px, muted);
   - one statement line (21 px / 700);
   - two pill chips: "FR · EN · ES" and "Work: Dangel Wellness, Trépied" (client projects only);
   - **primary button "Save my contact"**: full width, 56 px tall, `#705AF8`, with an add-person icon and a soft violet shadow.
3. Offer card (light violet `#F5F3FF`, border `#E4DFFD`, 16 px radius):
   - eyebrow "FREE · 5 BUSINESS DAYS";
   - title "3 concrete ideas to improve your website.";
   - one line for people with no site;
   - outline button "Get my ideas", which opens the confirmation or form state.
4. Text link "Book a call →".

**Below the fold:**

5. "WHAT I DO": three bordered cards for BUILD / FIX / CARE, each with its one-line text from the home page.
6. "WORK": the carousel of 3 project cards (16:10 thumbnail, name, one line). Shamanicca is labelled as a Magneto project, not a client project, exactly as the home page does. Below it, a "See all work" link.
7. Dark closing card:
   - "Let's start with a conversation." and one supporting line;
   - "Book a call" button;
   - rows for email, phone and "Save my contact (vCard)".
8. Footer: © Magneto · Privacy policy.

**Confirmation state (after the vCard tap):**
- a dark status box: "My contact is ready". iPhone: tap "Create New Contact". Android: open the downloaded file.
- the eyebrow, then "While you're here: 3 concrete ideas for your website?" and the no-site line;
- fields "Your website" (with a "No site yet" checkbox) and "Email", 52 px tall with labels;
- the unchecked newsletter checkbox, the privacy line and the primary button "Get my ideas";
- the link "No thanks, back to the page".

## 6. Copy

The draft copy exists in **French** in the mockup. The **English and Spanish copy is being written by Mauricio in parallel**, so the spec should define the dictionary keys and treat the text as a placeholder until he delivers it. Reuse the home page's BUILD / FIX / CARE and project texts in each locale.

FR draft (mockup):
- Statement: « Stratégie, conception et développement de sites web pour les entreprises de services. »
- Offer: « GRATUIT · 5 JOURS OUVRABLES » / « 3 idées concrètes pour améliorer votre site. » / « Pas encore de site ? Je vous envoie plutôt les éléments essentiels qu'il doit contenir. » / button « Recevoir mes idées »
- Confirmation: « Mon contact est prêt » / « Et pendant qu'on y est : 3 idées concrètes pour votre site ? »
- Closing: « Commençons par en parler. » / « Vous travaillez directement avec moi, de la stratégie jusqu'à la mise en ligne. »

## 7. Acceptance (the spec expands this)

- `/carte` → 200 in English; a phone set to French gets `/fr/carte`; a phone set to Spanish gets `/es/carte`; a choice made with the switcher sticks.
- The page has `noindex, follow` and does not appear in `sitemap.xml`.
- The vCard opens and saves on a **real iPhone and a real Android** (Mauricio tests both).
- The form: valid → success; invalid → errors shown inline; spam honeypot → silently dropped; the newsletter opt-in is stored only when ticked.
- Lint introduces no new errors; typecheck, tests and build pass; the build log has no `invalid JSON (status: 202)`.
- The temporary redirect rule is gone.
