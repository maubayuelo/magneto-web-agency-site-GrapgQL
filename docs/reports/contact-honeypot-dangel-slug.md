# Report — contact honeypot rename + Dangel case slug (`fix/contact-honeypot-dangel-slug`)

- Spec: none (small task from Mauricio, 2026-12-03, after #55). Decision record: `docs/adr/0010-dangel-case-slug-rename.md`.
- Author: Dev · Date: 2026-12-03

## Result
Done. Fix 1 is committed (`29771bc`). Fix 2 and ADR 0010 are staged, and the end-to-end check passed against the
local CMS after Mauricio renamed the 3 local posts. Production WordPress and Vercel were not touched.

## Changes
**Fix 1 — contact honeypot (`29771bc`).** The honeypot `company` could be filled silently by browser autofill, dropping
real inquiries. Now `contact_hp`, the same pattern as carte's `carte_hp`.
- `src/utils/inquiry.ts` — `CONTACT_HONEYPOT = 'contact_hp'`; payload type and pass-through use it.
- `src/components/organisms/ContactForm.tsx` — the input, state and request body use the constant. Unchanged:
  `tabIndex={-1}`, `autoComplete="off"`, the `aria-hidden` off-screen `.contact-form__hp` wrapper, all visible UI.
- `src/pages/api/contact.ts` — reads the new name. A request carrying only `company` is now a normal inquiry.
- Tests: `contact.test.ts` (test (d) + 1 new: `company` is ignored), `ContactForm.test.tsx`, `inquiry.test.ts`.

**Fix 2 — Dangel slug `fashion-company-ecommerce` → `dangel-wellness` (staged).**
- `next.config.ts` — `redirects()`: `/projects/…`, `/fr/projects/…`, `/es/projects/…` → same path with
  `dangel-wellness`, `statusCode: 301` (not `permanent`, which sends 308). No `/en` rule (`/en/*` is a 404 by design).
- `src/utils/page-metadata.ts` — `CASE_STUDY_KEYS` maps `dangel-wellness`; the old key stays for the transition
  (ADR 0010 §Decision 3).
- `src/__tests__/next-config.test.ts` (new) — exactly the 3 rules, 301, no `permanent`, no `/en`.
- `src/utils/page-metadata.test.ts`, `src/app/[locale]/carte/api.test.ts` — the new slug (case metadata in EN/FR/ES via
  the existing loop; carte work line).
- `docs/adr/0010-dangel-case-slug-rename.md` (new) — decision, why, release order, 301 vs 308, rejected option, rollback.

## Gate
| Check | Result | Notes |
|---|---|---|
| lint | passed (vs baseline) | 65 errors / 76 warnings after each fix = the current baseline (AGENTS.md / AC-G1 still say 115 / 110). |
| typecheck | passed | |
| tests | passed | Fix 1: 61 files, 1039. Fix 2: 62 files, **1043**. |
| build | passed | `env -u ALLOW_UNTRANSLATED_LOCALES ENABLED_LOCALES=en,fr,es npm run build`: 41/41, 0 `invalid JSON (status: 202)`, after each fix. |
| runtime, fix 1 (`next start -p 3100`) | passed | See Evidence. |
| runtime, fix 2 before the local CMS change | passed | 3 × 301; new URL 404 (expected: local WP still old). |
| end-to-end, fix 2 after the local CMS change | passed | See Evidence; one transient cache effect, see Issues. |
| visual (375 / 768 / 1440) | not run | No visible UI change in either fix (honeypot is off-screen; slug only changes URLs). |

## Evidence
Fix 1, local server, `DISABLE_SMTP=1`:
```
/contact, /fr/contact, /es/contact:
  <div class="contact-form__hp" aria-hidden="true"><input type="text" tabindex="-1" autoComplete="off" name="contact_hp" value=""/>
  name="company" inputs: 0
POST contact_hp="Bot"   → {"success":true}                  log: "Contact honeypot filled: inquiry dropped"
POST company="Acme"     → {"success":true,"delivered":false} log: "DISABLE_SMTP=1: inquiry not delivered"
```
Fix 2 — local CMS after the rename (GraphQL, read-only):
```
270 en / 598 fr / 615 es → slug dangel-wellness, modified 2026-12-03T19:55–19:56
projects(where:{language, name:"dangel-wellness"}) → 270 / 598 / 615; name:"fashion-company-ecommerce" → []
```
The server had been built **before** the CMS change (same situation as a Path S staged build made before the WP edit):
```
301 /projects/fashion-company-ecommerce    -> /projects/dangel-wellness      (curl -L: 1 redirect → 200)
301 /fr/projects/fashion-company-ecommerce -> /fr/projects/dangel-wellness   (curl -L: 1 redirect → 200)
301 /es/projects/fashion-company-ecommerce -> /es/projects/dangel-wellness   (curl -L: 1 redirect → 200)
301 ...?utm_source=x → query kept · 308 trailing slash → no slash, then 301 · 404 /en/projects/fashion-company-ecommerce
200 /projects/dangel-wellness     <title>Dangel Wellness — Trilingual Website | Magneto
200 /fr/projects/dangel-wellness  <title>Dangel Wellness — Site web trilingue | Magneto
200 /es/projects/dangel-wellness  <title>Dangel Wellness — Sitio web trilingüe | Magneto
carte (/carte, /fr/carte, /es/carte): Dangel card href = <prefix>/projects/dangel-wellness, no old slug in the page,
  card text = "Dangel Wellness" + the locale's carte.work.lines.dangel (EN/FR/ES, identical to the dictionary)
/projects, /fr/projects, /es/projects, /, /fr, /es: Dangel links → dangel-wellness (0 old)
sitemap.xml: https://www.magnetomarketing.co/projects/dangel-wellness (no old slug)
controls: 200 /projects/trepied-trepied-ca, /fr/projects/shamaniccas-ecommerce, /, /fr/carte · 404 /esto-no-existe
```
Server on 3100 started and stopped by me twice (PIDs 17783 / 17797, 18349 + child); stopped by PID, not by port.

## Deviations
- None from the approved proposal. One test title changed in `carte/api.test.ts` ("maps the 3 case-study slugs" →
  "…(Dangel: new and transition slug)") because it now asserts 4 slugs.

## Issues found (not fixed)
1. **Requesting the new URL before the WP change poisons it for about a minute (release-relevant).** I requested
   `/…/dangel-wellness` before the local rename (expected 404). After the rename:
   - 1st request: **404** (the cached not-found, served while Next refreshes in the background);
   - next ~1 min: **200 with the Dangel body but the not-found `<title>`** in FR and ES ("Réalisation introuvable",
     "Proyecto no encontrado"), from the stale 60 s data cache used by `generateMetadata`;
   - then correct titles everywhere.
   On production nobody links the new URL, so this only happens if we request it ourselves. The checklist below
   forbids requesting `dangel-wellness` on the staged or live deployment before the WP change, and checks titles,
   not only status codes.
2. **Pages not requested since the change show the old slug on their first hit** (e.g. `/fr`, `/es` home): stale while
   refreshing, correct on the next request. The 301 covers those links. Same ~60 s behaviour as ADR 0010 describes.
3. `docs/specs/release-runbook.md` smoke loops (lines 682 and 1692) still list `/projects/fashion-company-ecommerce`;
   after this release they print 301. Not changed (docs out of scope).
4. Local CMS 2 now has `dangel-wellness`; production still has the old slug until the release. Unit tests are mocked
   and unaffected.
5. Not tested: the live (old) deployment's behaviour in the window between the WP change and Promote (old URL may 404
   after its cached page refreshes). Inferred from the same ISR behaviour, as in ADR 0010.
6. Follow-up tidy-up PR: remove `'fashion-company-ecommerce'` from `CASE_STUDY_KEYS` once the release has been live a
   few days. The 301s stay.

## Release checklist — Path S + WP production slug change
Uses the runbook's Path S conventions (C-12 / C-13): `$SITE=https://www.magnetomarketing.co`, `$STAGED` = the staged
URL, `CH` = the optional protection-bypass header array. **Never request `…/projects/dangel-wellness` before step 4.**

1. **Merge** the PR (its preview checked as usual; on the preview the old Dangel URL 301s to a 404 — expected, since
   production WP still has the old slug; don't open the new URL there).
2. **Record the rollback target:** the Current Production deployment ID → `notes.md`.
3. **Staged deployment** from `origin/master` (runbook C-12 Path S steps 1–6: `git archive` export,
   `vercel deploy --prod --skip-domain`, `$STAGED`, `CH`). Build log: 0 `invalid JSON (status: 202)`; the prerendered
   project paths still show `fashion-company-ecommerce` (built before the WP change; expected). Checks that don't touch
   the new URL:
   ```bash
   for u in / /fr /es /projects /fr/projects /es/projects /projects/trepied-trepied-ca /fr/projects/shamaniccas-ecommerce /es/projects/trepied-trepied-ca /fr/carte /es/carte; do curl -s "${CH[@]}" -o /dev/null -w "%{http_code} $u\n" "$STAGED$u"; done   # all 200
   curl -s "${CH[@]}" -o /dev/null -w "%{http_code} /esto-no-existe\n" "$STAGED/esto-no-existe"                       # 404
   for p in "" /fr /es; do curl -s "${CH[@]}" -o /dev/null -w "%{http_code} $p/projects/fashion-company-ecommerce -> %{redirect_url}\n" "$STAGED$p/projects/fashion-company-ecommerce"; done
   # 301 -> $STAGED<p>/projects/dangel-wellness  (no -L: don't follow yet)
   ```
4. **WP production — 3 posts** (Projects → language switcher): Dangel Wellness **EN (ID 270)**, its **FR** and its
   **ES** translation (production IDs may differ from local 598 / 615). Each: Permalink → Edit → `dangel-wellness` → OK
   → **Update**; reload; the permalink ends `/dangel-wellness/` (not `-2`). Optional read-only check (may hit the
   SiteGround challenge, R-16; then trust the admin):
   ```bash
   curl -s https://cms.magnetomarketing.co/graphql -H 'Content-Type: application/json' --data '{"query":"{ en: projects(where:{language:\"en\", name:\"dangel-wellness\"}){nodes{databaseId}} fr: projects(where:{language:\"fr\", name:\"dangel-wellness\"}){nodes{databaseId}} es: projects(where:{language:\"es\", name:\"dangel-wellness\"}){nodes{databaseId}} old: projects(where:{language:\"en\", name:\"fashion-company-ecommerce\"}){nodes{databaseId}} }"}'
   # en/fr/es: one node each; old: []
   ```
   The exposure window starts now (old URL on live may 404 after ~60 s; new URL on live already works).
5. **On `$STAGED`, ≥ 60 s after step 4** — request each page twice, judge the second response:
   ```bash
   for p in "" /fr /es; do u="$p/projects/dangel-wellness"; curl -s "${CH[@]}" -o /dev/null "$STAGED$u"; sleep 2; curl -s "${CH[@]}" "$STAGED$u" -w "\n%{http_code}" | { b=$(cat); echo "$(echo "$b" | tail -n1) $u $(echo "$b" | grep -o '<title>[^<]*' | head -1)"; }; done
   # 200 + "Dangel Wellness — Trilingual Website" / "— Site web trilingue" / "— Sitio web trilingüe"
   # (a not-found title = stale cache: wait 60 s and repeat; don't promote on it)
   for p in "" /fr /es; do curl -s "${CH[@]}" -L -o /dev/null -w "$p/projects/fashion-company-ecommerce → %{num_redirects} redirect → %{http_code} %{url_effective}\n" "$STAGED$p/projects/fashion-company-ecommerce"; done
   # 1 redirect → 200 …/dangel-wellness
   for u in /carte /fr/carte /es/carte /projects /fr/projects /es/projects; do curl -s "${CH[@]}" -o /dev/null "$STAGED$u"; done; sleep 3
   for u in /carte /fr/carte /es/carte /projects /fr/projects /es/projects; do echo "$u: $(curl -s "${CH[@]}" "$STAGED$u" | grep -o 'projects/\(dangel-wellness\|fashion-company-ecommerce\)' | sort | uniq -c | tr '\n' ' ')"; done
   # only dangel-wellness
   curl -s "${CH[@]}" "$STAGED/sitemap.xml" | grep -o '<loc>[^<]*projects/[^<]*'   # …/projects/dangel-wellness, no old slug
   ```
   In the browser on `$STAGED/fr/carte`: the Dangel card shows its line ("Site trilingue pour un professionnel du
   bien-être à Montréal.") and opens `/fr/projects/dangel-wellness`. Any failure → don't promote; rollback below.
6. **Promote** (runbook C-13 Path S): re-read the Current Production ID = step 2's; Promote the staged deployment; the
   dialog names `www.magnetomarketing.co` and doesn't say "rebuild"; within 3 min Current ID = the staged ID.
   The exposure window ends.
7. **Live smoke on `$SITE`** (≤ 5 min): step 5's three loops with `$SITE` (no `CH`), plus `/`, `/fr`, `/es` → 200.
8. **Rollback**, if anything fails:
   - before Promote: restore `fashion-company-ecommerce` on the 3 WP posts; the live site is back as soon as its
     caches refresh (~60 s); delete or ignore the staged deployment;
   - after Promote: restore the 3 WP slugs **and** Instant Rollback to step 2's ID (Hobby: only the immediately
     previous deployment, R-18). Rolling back only the frontend leaves the new URL working and the old URL 404;
     rolling back only WP makes the old URL 301 to a 404.
9. **After:** Search Console → URL Inspection on `$SITE/projects/dangel-wellness` (optional); in a few days, the tidy-up
   PR (Issue 6) and the runbook smoke lists (Issue 3).

## Proposed commits
- `fix(contact): rename the honeypot to contact_hp so browser autofill can't drop real inquiries` — committed `29771bc`.
- `feat(projects): rename Dangel case slug to dangel-wellness with 301s from the old URLs (ADR 0010)` — staged
  (6 files).
- `docs(reports): contact honeypot and Dangel slug report with the Path S release checklist` — this file (unstaged;
  or add it to the fix 2 commit, your call).

## Time
Agent time: unknown (not measured). Human time: the local CMS rename (2 attempts) and the reviews.
