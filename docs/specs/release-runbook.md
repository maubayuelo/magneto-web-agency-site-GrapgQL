# Release runbook — production FR/ES posts (Part A), media and rehearsal (Part B), release day (Part C)

- **Status: Draft for review (rev 0.5, 2026-12-01).** rev 0.4 was Approved (Mauricio + Senior Architect,
  2026-11-25, with the review corrections 3a-3f). rev 0.5 rewrites C-11, C-12 and C-13, adds P-7 and R-16 … R-18,
  moves the fallback date and records the 12-01 facts. It changes nothing in Part A, §B1 … §B3, C-0 … C-10 or the
  Expected table. Two decisions are proposed, not taken: **D-R11** (fallback date) and **D-R12** (the staged
  production path). Until they are approved, rev 0.4 C-11 … C-13 are superseded only as far as the facts go (C-11
  steps 1-2), and C-12 / C-13 run as **Path F**.
- **rev 0.4 (2026-11-25)** records the rehearsal result (§B3 PASS, RH-6 0 mismatches), the measured Expected values,
  the C-6 probe exception, Mauricio's G-8 decision (ES ships; Plan B withdrawn), the F-13 Vercel correction and P-2's
  partial close. It changes no batch, gate or order, and nothing in Part A or §B1 … §B3. The review added the GNG-0
  ES-only contingency (3d), moved the hero alt fix into C-14 (3c) and the pre-promote deployment re-read (3e).
- Author: Architect · Reviewed by: Mauricio + Senior Architect · **Run by: Mauricio.** Every production action (SSH,
  WP admin, Vercel, GA) is his. Agents never write to production. The Dev has read-only production GraphQL on release
  day only (D-R5).
- Date: 2026-11-19 · Branch: `spec/release-runbook` (from `master` @ `bc8688b`, after PR #46).
- Depends on:
  - [5c loader spec](phase-5c-loader.md) rev 3.1: §5 method, §8 + "Production rule (D-7 B)", release-day notes;
  - [5c-rest spec](phase-5c-rest.md) rev 0.3: §7 (D-9 B), §8 (titles), §10 "What release day needs";
  - [5c-rest report](../reports/phase-5c-rest.md);
  - [5c loader report](../reports/phase-5c-loader.md), AC-12 addendum;
  - [privacy-route spec](privacy-route.md) §6 / §7 and [its report](../reports/privacy-route.md);
  - [5f report](../reports/phase-5f-analytics-consent.md) "What you must set in Vercel";
  - `docs/ai/WORKFLOW.md` "Release process"; the [5a production runbook](phase-5a-production-acf-runbook.md) for the
    SSH pattern.
- Dates (estimates):
  - rev 0.3 Approved Thu 11-19 or Fri 11-20 (P-1);
  - **Part A by Sun 11-22** (the slip trigger);
  - media Mon 11-23;
  - B0 Mon 11-23 – Tue 11-24;
  - rehearsal Wed 11-25 – Fri 11-27 (**done 11-25: RH-6 0 mismatches**, rev 0.4);
  - go/no-go Tue 12-01;
  - **P-7 staged-deployment proof Wed 12-02** (rev 0.5);
  - **release Thu 12-03, EN + FR + ES** (G-8, rev 0.4);
  - **fallback Sat 12-05** (D-R11, rev 0.5; last possible date Tue 12-08). The site must be live before Mauricio's
    networking event on Wed 12-09. rev 0.4's fallback Thu 12-10 is no longer valid.

## Revision
**rev 0.2 (2026-11-19), Mauricio's decisions and corrections:**
- **R-12 is closed (fact, Mauricio).** Production was updated on 2026-11-18, and local was brought to the same plugin
  versions and the same PHP 8.2.35 on 2026-11-19 (F-6). Local and production are now the same environment. D-R1 is
  removed as moot. The loader was re-verified locally under PHP 8.2.35: check-translations 6/6 PASS, EN dry-run
  0 changes.
- **D-R2 approved, with conditions** (§B2):
  - every existing guard stays untouched;
  - only a host allowance is added, and it needs an explicit `target=production`;
  - committed tests prove that a production host without `target=production` aborts.

  The rehearsal needs its own allowance, `target=rehearsal`. This is recorded as D-R2a for confirmation.
- **D-R3 approved.** The rehearsal on a production copy is its own step (§B3). It produces every "Expected" total
  and proves B0 before production. The local numbers are never used as expectations.
- **D-R4 approved:**
  - the hero image and removing the testimonial thumbnails go into the D-9 B save;
  - no reordering, backup first, one Update.
- **D-R5 approved:**
  - Dev read-only access, release day only;
  - the allow rule is scoped to `https://cms.magnetomarketing.co/graphql`.
- **D-R7 approved:** 18 posts.
- **D-R8 approved:** run the ES load even if ES is not enabled at launch.
- **D-R9 decided: three EN admin saves**, not a script (C-5, Appendix C removed). The Architect does not claim the
  script is materially safer. The admin route's known side effects are absorbed by placing the saves before the EN
  load, and a slug check follows each save (see D-R9).
- **Two creation paths (fact, Mauricio, 2026-11-05 local):**
  - case posts were created from the projects list with **"+"**;
  - pages via **Translation Management → Duplicate → Translate independently**.

  §A2 specifies both paths, and §A3 says which one applies to each of the 18 posts.
- **New Part B §B1:** the missing production media, as its own prep step with a checklist.
- **Open questions answered:**
  - production `home` is `http://cms.magnetomarketing.co`;
  - the privacy pages most likely hold the no-analytics text, and A0 checks it;
  - Vercel `ENABLED_LOCALES` = `en`; GA ID set for Preview only.
- Parts renumbered: A = posts, B = prep (media, B0, rehearsal, other prep), C = release day.

**rev 0.2.1 (2026-11-19), Mauricio's corrections before A0:**
- **D-R2a approved.** `target=rehearsal` → `http://magneto-prod-rehearsal.local`. The URL search-replace on the
  restored dump is now explicit, with a check that 0 replacements remain (§B3 RH-2).
- **A0 order:**
  - the canonical frontend host (A0.2g) runs **first** and sets `SITE`;
  - the live routes (A0.2h) and the sitemap (A0.2i) then run against that host, never against a redirecting one;
  - the host is saved in `$RB/canonical-site.txt` for every later session.
- **Content-freeze sequencing:** the rehearsal dump (RH-1) is taken **after** the 18 posts exist and the media is
  uploaded, never before. The new "Order of operations" section states it, and RH-1 verifies it before dumping.
- **A0.2f fallback:** if the `where: { language }` argument errors, an unfiltered query still returns data (EN nodes
  with their FR/ES `translations`), and a core-fields-only query covers the case where the WPML fields fail too.

**rev 0.2.2 (2026-11-19), D-R6 approved with three additions; Status → Approved for the current scope:**
- **C-3a (new):** a live look on the canonical `SITE` right after C-3 (home, one case, Services), recorded. Also:
  - a window rule: C-3 → C-13 as short as possible, with a time limit;
  - "the live site looks broken" is a stop condition (→ abort path).
- **§C-R0 abort path (new):** separate from the per-step rollbacks. It sets out:
  - restore B0;
  - revert the Vercel env;
  - keep the old frontend promoted;
  - reschedule to 12-10.

  Mauricio decides. A table shows at which gates it is still cheap.
- **GA row:** collected hits can be deleted through a GA data-deletion request; it is slow; Law 25 note.
- Consistency fix in §C-R row "C-10 … C-12": "acceptable ≤ 1 day" is replaced by the window limit, so the row agrees
  with the new window rule.

**rev 0.3 (2026-11-19), A0 values (read-only, production, 16:50 UTC) and four deviations; Status → Draft for
review:**
- **Source.** Mauricio's A0 files in `$RB`: `A0-domain-20261119-1150.txt`, `A0-production-inventory-20261119-1150.txt`,
  `A0-privacy-20261119-1150.json`. The Architect has no read access to `$RB`; every A0 value here is as Mauricio
  transcribed it. Values not transcribed are marked unmeasured (A0.3 "Not transcribed").
- **Confirmed as expected (fact):** the A0.3 rows `home` / `siteurl`, sync option, FR/ES posts, dup meta, EN repeater
  rows, `display_order`, media, check-translations, generalSettings. A-1 and A-3 are closed; O-1 is closed
  (`SITE` = `https://www.magnetomarketing.co`). The A0.2f language filter works on production; no fallback was needed.
- **D1 PHP:** production 8.2.36, local 8.2.35. Classified as environment drift, accepted, not material (F-6). A0.3 and
  C-1.1 expect 8.2.36; RH-2 step 1 no longer names a version.
- **D2 live baseline:** `/privacy-policy` 404 and 8 sitemap `<loc>`. Classified as an expectation error in rev 0.2.2,
  not a production problem (A0.3 "A0 result"). A0.3, A4, C-1.5 and C-R0 step 4 now compare against the measured
  numbers.
- **D3 apex 307:** recorded, not fixed here; it belongs with the Phase 7 items.
- **D4 plugins:** 20 production / 19 local; the one difference is `sg-ai-studio` 1.3.3 (SiteGround-only). Accepted gap;
  Mauricio's decision: it stays active. F-6, RH-2 step 2 and the §B3 intro are amended.
- The rev 0.2 sentence "Local and production are now the same environment" is superseded by D1 and D4 (kept as
  history).
- Unchanged: §A3, the batch order, the gates, D-R2 … D-R9 and D-R2a.
- **Same day, after Mauricio's answers (measured unless marked):**
  - **F-6:** the full plugin lists (20 / 19), `svg-support` 2.6.4 on both sides, and web PHP 8.2.36 (Site Tools)
    next to the CLI.
  - **D-R10 (new, decided by Mauricio):** two levels for version changes at C-1.1, stop vs record. C-1.1 is amended.
  - **F-14 / O-2:** A0.4 shows that all three production privacy pages already hold the Version A (GA) §5, dated
    3 December 2026. The "no-analytics text" assumption was false and is removed; O-2 is closed.
  - **C-10 is inverted:** with GA on it only verifies. An edit is needed only for GA-off (§5 → Version B) or a 12-10
    release (dates). P-3, GNG-0, §C-R0 steps 3 and 5 and R-14 (new) follow from this.
  - **D2 proven:** the live Production deployment is commit `55d4350` (PR #14, Phase 4), and its build manifest has
    no `privacy-policy` route.
  - **F-13:** the env values are marked as reported, not measured.
  - **P-1** moves to Thu 11-19 / Fri 11-20.
  - **`/packages` sitemap entry:** a separate small PR before P-5, otherwise Phase 7 (§B4 note). V-8's expected
    count is 9 without that PR and 10 with it.
- **Approved (Mauricio + Senior Architect, 2026-11-19)** with one amendment: `classic-editor` inactive or missing is a
  D-R10 stop. Its version changes stay at "record, don't stop". Every admin click path (Part A paths P / J; C-3, C-5,
  C-7) assumes the classic editor (`WP-SETUP.md:72`).

**rev 0.4 (2026-11-25), rehearsal results, G-8, Vercel correction; Draft for review.** Source: the RH-6 section of
`docs/reports/release-runbook.md` (on `master` @ `e4d6c40`) and Mauricio's brief of 2026-11-25. Items as numbered in
the brief:
- **ONE, the C-6 probe exception (§C-6).** On the production copy the EN load exits non-zero
  (`FAIL values of fr/es posts changed`, `Error: 1 read-back check(s) failed`) while every field writes, every
  read-back line is `ok` and the second dry-run is 0 / 0. Cause (measured in the dumps): ACFML/WPML Copy carries the
  seven `serviceGroup` values and the Packages `sections` counter from EN to FR/ES as the EN load writes them. Delta:
  Services FR 582 / ES 644 85 → 92, Packages FR 596 / ES 637 71 → 72, the other 14 entries byte-identical. C-6's stop
  list now treats exactly that delta (with every read-back `ok` and a 0 / 0 second dry-run) as **continue**; any other
  probe change stays a stop. **No loader change:** it would need a new bundle and a new rehearsal (§B2 "Any later
  change"), eight days out. The C-7 load left the probe byte-identical, so no other Copy path fires during the EN loads.
- **TWO, the Expected table (Part C intro).** The measured RH-6 values, in release order, replace every
  local-derived expectation.
- **THREE, F-11 corrected.** Measured appends: EN 11, FR 9, ES 9. C-8 / C-9 expect 9.
- **FOUR, C-7 admin-save side effects** recorded beside F-10; C-7's probe baseline is taken fresh.
- **FIVE, media IDs across environments** noted under V-5.
- **SIX, attachment 748 alt text:** a production defect, fixed by one wp-cli line in C-14 (C-14.1, review 3c), not
  before: an earlier fix would break the content freeze.
- **SEVEN, attachment counts:** 186 → 234 → 288; the open item is "+24 in §B1, cause unknown" (§B1 result, review 3b).
  No action (Post-release list PR-2).
- **EIGHT, rehearsal conditions** recorded (§B3 "Result").
- **NINE, G-8 decided (Mauricio, 2026-11-25): Spanish ships.** Release = EN + FR + ES on Thu 12-03. **Plan B (an
  EN + FR launch) is withdrawn.** C-11 sets `en,fr,es` with no alternative; GNG-0 no longer offers `en,fr`. Kept:
  dropping one locale **after C-13** as a targeted rollback (§C-R), no longer called Plan B. **Amended at review (3d):**
  a narrow GNG-0 ES-only contingency (§B4 GNG-0) replaces "an ES 'no' moves the whole release".
- **TEN, F-13 corrected.** `NEXT_PUBLIC_GA_ID` is already set in Vercel for Production, Preview and Development, the
  same value; rev 0.2 / 0.3 said Production stays unset until GNG-0, which was false. C-11's GA step becomes "verify it
  is set and matches". A GA-off outcome now has to **unset** it explicitly (not contemplated before). Preview
  `ENABLED_LOCALES` is already `en,fr,es`, so C-12 exercises the FR and ES routes. Measured: GA is not collecting today
  (the promoted build is Phase 4's, with neither tag nor banner).
- **ELEVEN, P-2 partly closed.** GA Internal Traffic and Developer Traffic data filters Active; the internal-traffic IP
  rule published. Open: the 5f launch ACs on the Preview.
- New R-15; R-13 updated; AC-B3-1 … AC-B3-3 marked met; O-3 raised (closed at review, 3f).
- Unchanged: Part A, §B1 … §B3 procedure, the bundle (no re-rehearsal needed: nothing here touches the CMS, the
  loader or the content files), the gates, the window limit, D-R2 … D-R10.
- **Review (Senior Architect + Mauricio, 2026-11-25): approved with five corrections, applied here:**
  - **3a** AC-B3-1 cites the two abort-proof files `RH-C4-guard-notarget.txt` and `RH-C4-guard-production.txt`.
  - **3b** "about 264" dropped (it was not a spec figure). The measured chain 186 → 234 → 288 is recorded; Part A's +48
    is explained; the open item is "+24 in §B1, cause unknown".
  - **3c** The hero alt fix is C-14.1, after the promote and outside the C-3 → C-13 window, not a G-4 box. The
    Post-release list keeps PR-2 only.
  - **3d** Decided by Mauricio: a GNG-0 ES-only contingency (`en,fr` on 12-03 if ES is the only blocker; any non-ES
    blocker → 12-10). C-11's default stays `en,fr,es`. Stated once in GNG-0 and referenced from G-8.
  - **3e** R-15 strengthened with the unexplained 2026-11-19 Production rebuild; an explicit "no Production promote or
    redeploy before C-13" instruction (Order of operations); C-13 step 1 re-reads the Production deployment ID.
  - **3f** Decided: the GA ID is removed from the Vercel Development scope. O-3 closed.

**rev 0.5 (2026-12-01), Vercel promotion path, env facts, host anti-bot, fallback date; Draft for review.**
Source: Mauricio's brief of 2026-12-01 and Vercel's public documentation, read on 2026-12-01 (F-17). Items:
- **C-11 step 1, fact corrected.** Production `ENABLED_LOCALES` reads **absent**, not `en` (rev 0.3 / 0.4 F-13 were
  wrong). Absent builds EN only (`src/i18n/config.ts:16-18`: unset or empty → `['en']`), so the live behaviour at A0.5
  stands. C-11 now **adds** the variable. It is set at C-11 and **never before C-9** (Order of operations). §C-R0
  step 2: the restore value is "absent", i.e. delete the variable.
- **C-11 step 2, "verify" → "set".** `ENABLED_LOCALES` was absent in Preview too. Mauricio set it to `en,fr,es` on
  2026-11-28 and verified it with a Preview build (F-19). rev 0.4's "Preview is already `en,fr,es`" was false.
- **C-12 / C-13 rewritten (F-17).** Promoting a Preview deployment rebuilds it with the Production variables, so the
  build checked at rev 0.4 C-12 was not the build that would go live. New:
  - **Path S (default once D-R12 is approved and P-7 passes):** a staged production deployment
    (`vercel deploy --prod --skip-domain`, Production variables, no domain), checked at its generated URL, then
    promoted by domain reassignment **without a rebuild**. Vercel documents it as available on **all plans**.
  - **Path F (fallback):** the rev 0.4 Preview check, then promote (rebuild), verify on the live domain within a
    **15-minute budget**, and Instant Rollback on any failure. Exposure stated in C-13F.
  - **P-7 (new, Wed 12-02):** proves Path S on this project and plan, with nothing public changing.
- **R-16 (new): host anti-bot challenge** (F-18; SiteGround ticket 5179514). Also R-17 (Path F exposure) and R-18
  (Hobby rollback depth).
- **Fallback date:** Thu 12-10 → **Sat 12-05** (D-R11, proposed; last possible Tue 12-08). Every body reference
  follows; the revision history keeps 12-10 as written.
- **F-19 recorded (reported by Mauricio, 2026-12-01):** trilingual Preview build 35/35; `/fr` and `/es` render with
  the French and Spanish UI chrome; the privacy policy published in FR and ES with effective date 3 December 2026.
- **Also corrected (facts, repo):** V-8 expects **10** `<loc>`, since the `/packages` PR (#51) merged on 2026-11-25
  (`src/app/sitemap.xml/route.ts:12` on `origin/master`). P-4 is closed: AC-10 approved 2026-11-28 (commit `14598b1`).
- New items: F-17 … F-19, A-6, O-4, O-5, P-7, R-16 … R-18, D-R11, D-R12, AC-P7.
- Unchanged: Part A, §B1 … §B3, the bundle, C-0 … C-10, the Expected table, the window limit, D-R2 … D-R10. No
  re-rehearsal is needed: nothing here touches the CMS, the loader or the content files.

rev 0.1 (2026-11-19): first draft.

## Goal
**Part A.** Production holds the **18** FR/ES translation posts that the release-day loads write to. Each one:
- is linked to its EN original (same trid);
- has the EN slug, its approved title and status `publish`;
- is detached (no `_icl_lang_duplicate_of`);
- has Copy rows equal to EN.

The posts are invisible, and EN is unchanged.

**Part B.** Before release day:
- production has the 10 new attachments;
- the loader can target production only on an explicit request (B0);
- a rehearsal on a copy of production has run every release-day step and recorded the expected totals.

**Part C.** On release day, Mauricio takes production from the legacy EN content to the approved EN/FR/ES content, sets
the Vercel env and promotes, following one ordered list. Every step has:
- a command or click path;
- an expected output;
- a stop condition;
- a rollback.

## Evidence (read-only, 2026-11-19, `master` @ `bc8688b`; local CMS reachable, HTTP 200)

**F-1. Production content state.** Not measured by the Architect.
- Mauricio (2026-11-19): production holds only the old EN content plus three privacy pages: EN 573, FR 575, ES 578.
- 3b E3 (`phase-3b-production-wpml-runbook.md:38-45`, 2026-10-25), "prod = local":
  - pages 2 home, 32 about-magneto, 34 services, 36 packages, 38 projects, 41 contact, 533 carte;
  - projects 270 / 224 / 498;
  - media IDs 50–528.
- 5a production report `:118` (2026-10-29): no FR/ES posts in production.
- **A0 (fact, 2026-11-19, rev 0.3): confirmed.**
  - EN pages 2 `home`, 32 `about-magneto`, 34 `services`, 36 `packages`, 38 `projects`, 41 `contact`, 533 `carte`,
    573 `privacy-policy`;
  - EN projects 224 `shamaniccas-ecommerce`, 270 `fashion-company-ecommerce`, 498 `trepied-trepied-ca`;
  - FR/ES: only `privacy-policy` 575 (fr) / 578 (es), trid 933, source `en`, `dup_of` none;
  - attachments 186, max ID 528.

**F-2. 18 posts are needed, not 13.**
- The 13-row checklist (5c `:435-451`) assumed that FR/ES `home`, FR `projects` and FR/ES Trépied existed. They exist
  locally (5c E4 `:86-108`), not in production.
- The content files load 9 posts per language (`python` read of `scripts/phase-5c/content/*.json`): services,
  packages, home, about-magneto, projects, contact and the 3 cases.
- The loader aborts if any target is missing (`load-content.php:186-189`).
- Local target shape, from the A0.3 query on local today:
  - FR: 683 privacy · 635 contact "Contact" · 558 projects "Réalisations" · 636 packages "Forfaits" · 637 services
    "Services" · 634 about-magneto "À propos" · 535 home "Accueil" · projects 550 "Trépied", 606 "Shamanicca",
    598 "Dangel Wellness";
  - ES: 686 privacy · 643 "Contacto" · 644 "Proyectos" · 645 "Paquetes" · 646 "Servicios" · 647 "Sobre Magneto" ·
    536 "Inicio" · projects 541 "Trépied", 625 "Shamanicca", 615 "Dangel Wellness";
  - every node lists `translations` → EN + the other language.

**F-3. The loader is local-only and resolves its files next to itself.**
- `load-content.php:37-41`: `home_url()` must equal `http://magneto-cms-2.local`, and no flag overrides it.
- `:75-76`, `:84-87`: the content JSON and the `docs/content/*.md` it pins by sha256 are read relative to `__DIR__`.
  So it can't run through `wp eval-file -`; it runs from a copy of the release commit.
- `:55-69`: a real run needs a `backup=<.sql>` that exists on the machine running WordPress and is < 3 h old.
- `:186-202`: the target guards (missing, language, slug, status, duplicate).
- `:545`: the restore hint.

**F-4. `check-translations.php` is production-safe.**
- No host guard by design (`:8-9`); it prints `home_url()` first (`:26`); no write call (5c AC-4).
- It checks rows 1-13 plus info rows 14-17 (`:29-50`) and prints `rows (target/EN)` per Copy repeater.
- It does not check FR `projects` (row 18).

**F-5. Production access pattern (worked 2026-10-29).**
- SSH `u3112-w527ltde781s@giowm1219.siteground.biz`, port 18765, key `~/.ssh/siteground_magneto_v2`.
- WordPress root `~/www/cms.magnetomarketing.co/public_html`.
- `wp eval-file -`, `wp db export -`, `wp db import -`.
- Site Tools → Speed → Caching → Flush.
- Source: `phase-5a-production-acf-runbook.md:122-126`, `:169-176`, `:264-270`, `:316-320`, `:351-359`.
- **Production `home`** = `http://cms.magnetomarketing.co` (GraphQL `generalSettings.url`, Mauricio, 2026-11-18).
  The http `siteurl` is pre-existing, deferred to Phase 7.

**F-6. Environment (fact; Mauricio 2026-11-18 / 2026-11-19; both sides re-measured at A0, 2026-11-19, rev 0.3).**
Production has **20** plugins, local **19**, all active. Set and versions are identical except `sg-ai-studio`. PHP
differs at patch level. **This is close, not parity** (D1, D4).

| Component | Production | Local |
|---|---|---|
| WPML (`sitepress-multilingual-cms`) | 5.4.0 | 5.4.0 |
| ACFML | 5.4.0 | 5.4.0 |
| WPML GraphQL | 5.4.0 | 5.4.0 |
| WPML SEO (`wp-seo-multilingual`) | 5.4.0 | 5.4.0 |
| WPML String Translation | 5.4.0 | 5.4.0 |
| WPGraphQL | 2.28.0 | 2.28.0 |
| WPGraphQL for ACF | 3.2.1 | 3.2.1 |
| ACF PRO | 6.8.11 | 6.8.11 |
| Yoast (`wordpress-seo`) | 28.9 | 28.9 |
| enable-cors | 3.0.0 | 3.0.0 |
| `svg-support` | 2.6.4 | 2.6.4 |
| `post-types-order` | 2.5.9 | 2.5.9 |
| `wpgraphql-ide` | 5.9.0 | 5.9.0 |
| `add-wpgraphql-seo` | 6.0.0 | 6.0.0 |
| `all-in-one-wp-migration` | 7.113 | 7.113 |
| `classic-editor` | 1.7.0 | 1.7.0 |
| `disable-media-sizes` | 2.7 | 2.7 |
| `post-type-switcher` | 4.1.1 | 4.1.1 |
| `simple-image-sizes` | 3.2.6 | 3.2.6 |
| `sg-ai-studio` | **1.3.3** | **absent** (SiteGround-only; cannot be installed locally) |
| **Plugins, total (all active)** | **20** | **19** |
| WP core | 7.1.5 | not transcribed |
| PHP, CLI (`php -v`; runs `wp eval-file`) | **8.2.36** (ZTS, built Nov 19 2026) | **8.2.35** (NTS, built Oct 22 2026) |
| PHP, web (Site Tools; runs the admin saves) | **8.2.36** | not measured separately (Local sets one PHP per site) |

- This table is the reported-version list that C-1.1 compares against (D-R10).
- **`svg-support` 2.6.4 is active on both sides (fact).** §B1 is covered.
- **D1: is the PHP patch difference material? The Architect's judgment: no, not for this runbook. But it is not
  parity.**
  - Fact: SiteGround raised the production patch version itself (binary built Nov 19 2026). Local's 8.2.35 is the
    version it had when "same PHP" was recorded on 2026-11-19.
  - Fact: A0.2d (`inventory.php`) and A0.2e (`check-translations.php`) ran on production under 8.2.36.
  - Assumption (8.2.36 changelog not read): a patch release in the 8.2 branch carries bug and security fixes, and no
    language or extension-API change. The loader uses core PHP and WordPress functions only.
  - Assumption: ZTS vs NTS is a build option of the CLI binary and does not change script semantics.
  - Fact: production web PHP is also 8.2.36 (Site Tools). This matters because the C-3 / C-5 / C-7 admin saves run
    under the web PHP, and the loader runs under the CLI. Both are 8.2.36.
  - What still guards it: the loader runs on 8.2.36 for the first time at the C-4 / C-6 dry-runs, and every real
    run sits between two dry-runs. The rehearsal runs on Local's PHP (RH-2 step 1), not on 8.2.36.
- **D4: `sg-ai-studio` is an accepted gap.** Mauricio's decision: it stays active in production, because changing a
  plugin's state before launch is not worth the risk. The rehearsal runs without it (RH-2 step 2).
- **`post-types-order` 2.5.9 is active on both sides.** It orders by `menu_order`. The projects grid sorts by
  `display_order` with GraphQL order as the tie-breaker (`projects/api.ts:64-77`), so the plugin can affect the
  fallback order. The rehearsal runs the same plugin and version, so its effect is exercised (assumption: its
  settings travel in the dump's options).
- The local re-verification under PHP 8.2.35: check-translations 6/6 PASS, EN dry-run 0 changes.
- The Copy-sync proof (5c AC-12) ran on WPML 5.4.0 (5c report `:795-800`).
- **Not yet proven on 5.4.0:** the two post-creation paths (Duplicate, "+"). The local posts were created on
  2026-11-05 under 4.7.6. The Part A pilots prove them.
- A0 recorded the full plugin list on both sides (A0.2b; table above).

**F-7. Release-day media that production can't have yet** (local GraphQL today; production's last media ID is 528,
F-1).

| Local ID | File (local `uploads/2026/11/`) | Title | Alt text | Used by |
|---:|---|---|---|---|
| 676 | `magneto-hero-phone-1.png` (1000×1000) | magneto-hero-phone | — | EN home hero `image` |
| 702 | `ico-layout-template.svg` | ico-layout-template | — | home featured row 1 icon; Services row 1 icon |
| 708 | `ico-wrench.svg` | ico-wrench | — | home featured row 2 icon; Services row 2 icon |
| 705 | `ico-shield-check.svg` | ico-shield-check | — | home featured row 3 icon; Services row 3 icon |
| 670 | `magneto-build-1.jpg` (1254×1254) | magneto-build | — | Services row 1 image |
| 659 | `magneto-fix.jpg` (1350×1350) | magneto-fix | "Illustration of a website problem being repaired" | Services row 2 image |
| 673 | `magneto-care-1.jpg` (1254×1254) | magneto-care | — | Services row 3 image |
| 699 | `ico-languages.svg` | ico-languages | — | Services row 5 icon |
| 693 | `ico-calendar-check.svg` | ico-calendar-check | — | Services row 6 icon |
| 696 | `ico-chart-no-axes-column.svg` | ico-chart-no-axes-column | — | Services row 7 icon |

- Services row 4 uses 476 `2025/10/icon-target.svg`, which is old and already in production.
- Case galleries (max IDs 525 / 514 / 521) and Packages icons (393 / 390 / 387) use only old media.
- Testimonial `thumb` is empty locally in every language (`local-fixtures.php:121`; 5c-rest report `:347`).
- All 10 files exist in `~/Local Sites/magneto-cms-2/app/public/wp-content/uploads/2026/11/` (listed today). Three
  carry a `-1` suffix from their local upload, so the files must be uploaded from that folder for the names to match.

**F-8. `display_order` is set by nothing in production.**
- The local EN values 10 / 20 / 40 come only from `local-fixtures.php:160-168`.
- A script diff of the fixture field keys against `en.json` finds three keys missing: `display_order`, plus
  `service_icon` and `thumb` (both images, handled by D-9 B).
- The loader refuses `display_order` in content files (`load-content.php:132,138`) and only copies EN → FR/ES.
- Its preference is Copy (5c E13 `:216-219`), so an EN admin save carries it to FR/ES.
- Without it, the grid falls back to "missing values last, GraphQL order" (`projects/api.ts:64`).

**F-9. The ACF schema in production is current.**
- `docs/acf/phase-5-field-groups.json` sha256 `36ca235f…e842cd4` = the file imported on 2026-10-29
  (`WP-SETUP.md:143`).
- No change since 2026-10-28 (`git log -- docs/acf`).

**F-10. Admin-save side effects (local, observed).**
- An EN admin save rewrites the loaded `wysiwyg` `<p>` HTML as plain text, and the next EN dry-run counts it
  (5c report `:831-835`; 5c-rest report `:204-215`, `:342-343`).
- A project admin save creates empty `bgimage` / `prefooter_cta_link` Copy meta on EN and FR/ES (harmless).
- **On 2026-11-18 the Dangel EN slug was found changed** around an admin save. The cause is unknown; it was reverted.
- **On the production copy (rehearsal, measured in the dumps; RH-6 report "C-7 admin save"; rev 0.4):** the C-7
  Services save, besides the 8 expected `wysiwyg` re-formats (`intro_body_html` + 7 `description_html`):
  - added empty `hero_cta_path`, `prefooter_cta_link`, `cta_path` and `bgimage` (with their `_…` key rows) on EN 34,
    and removed `_yoast_wpseo_content_score` / `_yoast_wpseo_linkdex` there;
  - added empty `bgimage` and `prefooter_cta_link` on FR 582 / ES 644;
  - copied the 14 Services media IDs to FR 582 and ES 644 (WPML Copy, intended by D-7 B).

  All harmless: the site doesn't read the empty values, and no dry-run counts them. The media copy changes the FR/ES
  Services probe **hash** between C-6 and C-7 while the count stays 92 (see C-7).

**F-11. Expected appends are not the local ones.**
- In production the FR/ES posts are created from the legacy EN before the EN load. The growth list
  (`load-content.php:209-214`) therefore predicts **11 `+ append` lines per language**:
  - Dangel `results` +3;
  - Shamanicca `solutions` +1 and `results` +3;
  - Trépied `results` +2;
  - Packages `sections` +2.
- Locally the counts were split across runs (7 + 2), and `sections` was already 2. This prediction is a cross-check
  only. **The expected values come from the rehearsal (§B3).**
- This corrects 5c §8 "Production rule" (`phase-5c-loader.md:541-542`).
- **Corrected by the rehearsal (fact, RH-6, rev 0.4): EN 11, FR 9, ES 9.** The project appends (9) match in every
  language. The EN load creates the two Packages `sections` rows, and WPML Copy sets the `sections` counter to 2 on
  FR 596 / ES 637 (no sub-field rows). The FR/ES loads therefore fill those two rows as 4 changes, not 2 appends
  (`RH-C8b-fr-dryrun` lines 97-100; ES the same). The 11-per-language prediction holds for EN only.

**F-12. Live-site exposure.**
- `ENABLED_LOCALES` is applied at build time (`config.ts:24-27`; `layout.tsx:132-136`).
- The only unfiltered read is `sitemap.xml/route.ts:9` → `GET_PROJECTS` without a language, relying on WPML's EN
  default (`src/data/projects.ts:28`). Part A checks the live sitemap after each batch.
- From the first EN write on release day, the live frontend shows the changed EN values within 60 s
  (`wp-graphql.ts:39`).

**F-13. Vercel.**
- Promoting a preview deployment rebuilds it with Production env; Instant Rollback does not rebuild (5f spec
  `:347-349`). **Confirmed and extended from Vercel's documentation in rev 0.5: F-17.**
- Env changes need a new build (5f report `:231-240`).
- rev 0.3 (reported, Mauricio, 2026-11-19): `ENABLED_LOCALES` = `en`; `NEXT_PUBLIC_GA_ID` = `G-N2YZ6SG2WM` for
  Preview only, Production unset until the 12-01 go/no-go. **The Production half was false** (corrected in rev 0.4).
- **Env values, read in Vercel by Mauricio on 2026-11-25 (rev 0.4; the Architect has no Vercel access):**

  | Variable | Production | Preview | Development |
  |---|---|---|---|
  | `NEXT_PUBLIC_GA_ID` | **set** | set | set |
  | `ENABLED_LOCALES` | ~~`en`~~ **absent** (rev 0.5) | ~~`en,fr,es`~~ **absent until 2026-11-28, then `en,fr,es`** (rev 0.5) | not recorded |

  - The GA ID is the same value in all three scopes. C-11 checks that it equals `G-N2YZ6SG2WM`.
  - **rev 0.5 (reported by Mauricio, 2026-12-01): the `ENABLED_LOCALES` row above was wrong in rev 0.3 and rev 0.4.**
    The variable was absent in **both** scopes. Absent builds EN only (fact, code: `parseEnabledLocales`,
    `src/i18n/config.ts:16-18`, unset or empty → `['en']`), so everything measured at A0.5 still holds. Preview was set
    to `en,fr,es` on 2026-11-28 and verified by a Preview build (F-19). **Production is still absent and is set at
    C-11, never before C-9.** Its restore value (§C-R0) is "absent".
  - **GA is not collecting today (measured):** the promoted build is still `55d4350` (Phase 4), which carries neither
    the tag nor the banner (A0.5 below: 0 matches for `gtag|googletagmanager|consent|privacy choices`). `NEXT_PUBLIC_`
    values are inlined at build time, so the set Production ID has no effect until a post-5f build is promoted (R-15).
  - Development scope: read only by `vercel dev` / `vercel env pull`, never by `npm run dev` from `.env.local`. The
    local GA ID must stay empty (AGENTS hard rule 2). **Decided (Mauricio, 2026-11-25): the GA ID is removed from the
    Development scope** (O-3 closed).
- **The live Production deployment (A0.5, fact, 2026-11-19):**
  - project `magneto-web-agency-site`; `www.magnetomarketing.co` is assigned to it;
  - branch `master`, commit `55d43506ed81a34c968364422929771ab11c69bc` ("Merge pull request #14 from
    maubayuelo/feat/phase-4-ui-microcopy"); Ready, 1 m 7 s;
  - its build manifest compiles `/[locale]`, `about-magneto`, `contact`, `packages`, `projects`, `projects/[slug]`,
    `services` and `[...rest]`. There is **no `privacy-policy` route.** The prerendered paths are `/en` only, so
    `ENABLED_LOCALES` = `en` at build time (measured for that build);
  - the live home has 0 matches for `privacy choices|consent|gtag|googletagmanager`. 5f is not live, and GA does not
    load in production today;
  - its "created" time is today, ≈ 4 h before 12:54: a Redeploy of the old commit, not a new commit. **Mauricio did
    not trigger it, and its cause was never established** (rev 0.4, 2026-11-25). Hence R-15 and the C-13 step 1
    re-read.
  - It is the live build and the C-0 Instant Rollback target unless another promotion happens first.
- Release process: `WORKFLOW.md:53-73`.

**F-14. Privacy.**
- GA §5 at EN `:841` / FR `:1032` / ES `:1035`; Version B at EN `:905` / FR `:1102` / ES `:1099` (export 2026-11-17).
- The ES **canonical copy** is still BORRADOR (`magneto-copy-es.md:973`; G-8, export 2026-11-17). The **production
  page** is not (below). **G-8 decided (Mauricio, 2026-11-25, rev 0.4): ES ships**, with the narrow GNG-0 ES-only contingency (§B4
  GNG-0). P-3 confirms the final ES text.
- Footer labels: "Privacy choices" / "Choix de confidentialité" / "Opciones de privacidad" (`en.ts:49`, `fr.ts:49`,
  `es.ts:50`).
- **Production pages (fact, A0.4 `A0-privacy-20261119-1150.json`, 2026-11-19).** rev 0.2.2's assumption that they
  "most likely hold the no-analytics text" was **false**.

  | Locale | ID | Status | Modified | Chars | GA §5 (Version A) |
  |---|---:|---|---|---:|---|
  | en | 573 | publish | 2026-11-10T19:15:54 | 8323 | yes |
  | fr | 575 | publish | 2026-11-10T19:20:16 | 10700 | yes |
  | es | 578 | publish | 2026-11-10T19:24:19 | 9670 | yes |

  - All three §5 texts name Google Analytics and say it is off by default and loads only on "Accept analytics" in the
    privacy banner. They state 14-month retention and that Google Signals is not enabled, and they point to the
    "Privacy choices" / "Choix de confidentialité" / "Opciones de privacidad" footer link.
  - Effective date and last-updated date in all three: **3 December 2026**.
  - Neither "BORRADOR" nor "DRAFT" appears in any of them.
  - The live frontend doesn't serve them today (`/privacy-policy` 404, F-13), so the GA text describes the release
    build, not the live one.
  - **Consequences:** C-10 is a verification when GA is on; an edit is needed only for GA-off or a fallback-date release (D-R11).
    The published date ties the pages to 12-03 (R-14).
- D-L checklist: `privacy-route.md:361-395`.

**F-15. Stale first render.** After a build, the first one or two requests served pre-load data on 14 of 27 routes
(5c-rest report `:260-265`). Verify on the second pass, ≥ 60 s after Ready.

**F-16. Why D-R5 is safe.**
- WPGraphQL mutations require an authenticated user with the matching capability. An unauthenticated request runs as
  the public user: it can only read published content, and every mutation is rejected.
- The Dev sends no cookie, no `Authorization` header and no application password, so its requests are of that kind.

**F-17. Vercel promotion, staging and rollback on Hobby (rev 0.5; Vercel's public documentation, read 2026-12-01 as
Markdown; the Architect has no Vercel access, so P-7 confirms it on the account).** Quotes are trimmed.
- [Promoting Deployments](https://vercel.com/docs/deployments/promoting-a-deployment) (page `last_updated` 2026-06-26)
  lists three ways to change what the production domain serves:
  - Instant Rollback: "assigning your domains to an existing deployment, rather than doing a complete rebuild";
  - "**Promote preview to production** … through a complete rebuild". "You cannot use your preview environment
    variables in a production deployment";
  - "**Promote a staged production build** … a production deployment which has never served production traffic … This
    option won't trigger a rebuild". After Promote: "Vercel will instantly promote the deployment; it doesn't require
    a rebuild."
  - States: **Staged** (no domain assigned), **Promoted**, **Current**. "If a deployment has already been promoted in
    the past, you can't promote it again."
  - "Promoting or rolling back reassigns your production domains in a background job … a job that has not finished
    within 3 minutes is treated as stale."
- [Environments](https://vercel.com/docs/deployments/environments), "Setting up a staging environment": the table row
  "**Staged production deployment** | You want to verify a build with production configuration before assigning
  production domains. | **All plans**" (a custom staging environment is Pro and Enterprise only). "Verify the
  deployment through its generated URL, then promote it … Promotion assigns the production domains without
  rebuilding." "Staged production deployments use production environment variables."
- [Deploying from the CLI](https://vercel.com/docs/cli/deploying-from-cli) and [`vercel deploy`](https://vercel.com/docs/cli/deploy):
  `vercel --prod --skip-domain`. "`--skip-domain` will disable the automatic promotion (aliasing) of the relevant
  domains to a new production deployment. You can use `vercel promote` to complete the domain-assignment process
  later." `stdout` is the deployment URL. `--meta KEY=value` adds metadata. "The CLI reads Git metadata from the local
  checkout"; without it the deployment has no branch association (not needed here: Path S uses Production variables,
  not branch-specific Preview ones).
- [`vercel promote`](https://vercel.com/docs/cli/promote) (2026-07-15): promoting a deployment built for Preview "will
  result in a new production deployment".
- [Instant Rollback](https://vercel.com/docs/instant-rollback) (2026-07-07): "**Hobby users can roll back to the
  immediately previous deployment**" (Pro / Enterprise: any eligible one). Eligible = previously aliased to a
  production domain. A rollback does not rebuild and does not apply changed variables. After a rollback Vercel turns
  off the auto-assignment of production domains.
- [Deployment Protection](https://vercel.com/docs/deployment-protection): "Standard Protection … protects all domains
  except production domains" (all plans), so a staged deployment's generated URL can be protected. Protection Bypass
  for Automation is "available on all plans" (header `x-vercel-protection-bypass`); Shareable Links are available on
  all plans, one per Hobby account.
- **Not documented, so not used:** whether "Promote to Production" of a Preview deployment yields a staged deployment
  when "Auto-assign Custom Production Domains" is off. Path S therefore uses `--skip-domain`, which acts per deployment
  and needs no project setting change.
- **Consequence for this project (fact, repo):** `master` builds as Preview (`WORKFLOW.md` "Release process") and there
  is no `origin/main` (`git branch -a`, 2026-12-01). So the dashboard route to a staged deployment (a push to the
  Production Branch with auto-assign off) has no branch to push to without changing the project's Git settings. The
  CLI route (`--skip-domain`) is the one that needs no setting change.

**F-18. Host anti-bot challenge (reported by Mauricio, 2026-12-01; SiteGround ticket 5179514).**
- SiteGround's Anti-Bot AI answers requests from Vercel's egress IPs with **HTTP 202 and an HTML challenge page**
  instead of the GraphQL JSON.
- Two addresses are whitelisted: **44.204.142.102** (runtime) and **54.152.242.90** (build). SiteGround allows **5 per
  site**, and the addresses **can change**.
- What the code does with it (fact): `fetchWPGraphQL` fails to parse the HTML and throws
  `WP GraphQL returned invalid JSON (status: 202)` (`src/utils/wp-graphql.ts:46-59`). What a page then shows depends on
  each caller (error state, empty section or `notFound()`); not measured here.
- At build time a challenged build fails or prerenders pages without CMS data. At runtime, on-demand renders and the
  60 s revalidations (`wp-graphql.ts:39`) from a non-whitelisted IP fail. Assumption, not measured: a failed
  revalidation keeps serving the last good page.
- Mitigation for later: **Option B** (as named in the ticket notes; not described in the repo), **not implemented**,
  not part of this release. R-16.

**F-19. Verified on 2026-12-01 (reported by Mauricio; the Architect did not re-measure: no Vercel or production
access).**
- Preview `ENABLED_LOCALES` = `en,fr,es` since 2026-11-28; it was absent before, as was Production's (F-13).
- A trilingual Preview build: **35/35**, with `/fr` and `/es` paths. Assumption: "35/35" is Next's
  `Generating static pages (35/35)` line; C-12 compares against that line.
- `/fr` and `/es` render with the French and Spanish UI chrome.
- The privacy policy is published in FR and ES with the effective date **3 December 2026** (consistent with F-14).
- Production `ENABLED_LOCALES` is still **absent**.

## Assumptions and open questions
- **A-1. Closed (fact, A0 2026-11-19).** The production EN IDs are those of F-1: pages 2, 32, 34, 36, 38, 41, 533,
  573; projects 270, 224, 498. In C-5, `<EN270>`, `<EN224>`, `<EN498>` are 270, 224 and 498.
- **A-2.** The two creation paths behave on WPML 5.4.0 as they did on 4.7.6 locally:
  - **Duplicate:** creates the copy with `_icl_lang_duplicate_of`, which *Translate independently* removes.
  - **"+":** creates a linked post with no duplicate flag. On the first save, ACFML copies the Copy fields, including
    the repeater rows.

  Pilots 1 and 2 prove each path on one post before the others.
- **A-3. Closed (fact, A0 2026-11-19).** Production EN has exactly the legacy row counts:
  - Services 7, Packages 3, `sections` 0;
  - home: featured 2, testimonials 4;
  - Dangel 3/4/3 with 5 images;
  - Shamanicca 3/3/3 with 7 images;
  - Trépied 3/4/4 with 7 images.

  These came from 5c E5 / E14. A0.2d measured them in production: equal on every repeater; `sections` has no meta
  row (0 rows). Dangel = 270, Shamanicca = 224, Trépied = 498.
- **A-4.** Uploading the 10 attachments (§B1) has no visible effect until a release-day save references them.
- **A-5.** No content edit happens in production from the rehearsal dump (§B3 RH-1) until C-14 (the content freeze).
  RH-1 is taken only after Part A and §B1 (see "Order of operations"). C-1.3 checks it.
- **O-1. Closed (fact, A0.2g 2026-11-19).** Canonical `SITE` = `https://www.magnetomarketing.co`, saved in
  `$RB/canonical-site.txt`. The apex redirects to it with a 307 (D3, A0.3).
- **O-2. Closed (fact, A0.4).** All three production privacy pages hold the Version A (GA) §5, dated 3 December 2026
  (F-14).
- **O-3. Closed (decided by Mauricio, 2026-11-25, review 3f).** `NEXT_PUBLIC_GA_ID` was also set in the Vercel
  **Development** scope (F-13). It is removed from that scope. Nothing in this runbook reads it.
- **A-6 (rev 0.5).** The documented Path S behaviour (F-17) holds for this project on Hobby: `--skip-domain` produces a
  Production deployment with no domain, and Promote assigns the domain without a rebuild. P-7 proves the first half;
  C-13 step 3 (same deployment ID) proves the second on release day.
- **O-4 (rev 0.5).** The project's Production Branch is not measured. It is not `master` (merges build as Preview), and
  there is no `origin/main`. Path S doesn't depend on it. P-7 step 1 reads it.
- **O-5 (rev 0.5).** The project's Deployment Protection level is not measured. C-12 step 6 handles both outcomes;
  P-7 reads it.

## Design

### Order of operations
Each step starts only after the previous one passes.
1. **A0** discovery (read-only), then **rev 0.3** (production IDs).
2. **Part A:** the 18 FR/ES posts in production (by Sun 11-22).
3. **§B1:** the 10 media files in production (Mon 11-23).
4. **§B2:** loader guard merged, then the release bundle built.
5. **§B3 RH-1: the production dump for the rehearsal.** It is taken **after** steps 2 and 3, so it contains the 18
   posts and the media.
   - A dump taken earlier would not contain them. The rehearsal would then abort at the first missing translation
     (`load-content.php:186-189`), or would differ from production.
   - **The production content freeze starts at RH-1 and ends at C-14.**
   - **No Production promote or redeploy in Vercel before C-13** (R-15; rev 0.4). The live Production deployment must
     stay the one recorded at C-0; C-13 step 1 re-reads it. **Exception (rev 0.5):** the P-7 proof deployment, which is
     staged (`--skip-domain`), never promoted, and deleted after P-7.
   - **Production `ENABLED_LOCALES` stays absent until C-11, and C-11 runs only after C-9** (rev 0.5). Set earlier, any
     Production build (an unplanned one, or P-7) would build the FR/ES routes before the FR/ES content is loaded.
6. **§B3 RH-2 … RH-6:** the rehearsal on the copy; the Expected table; the equality read-back.
7. **GNG-0** (Tue 12-01).
8. **P-7** (Wed 12-02): the staged-deployment proof; it decides Path S or Path F (rev 0.5).
9. **Part C** (Thu 12-03).

Any production content or media edit between RH-1 and C-14 invalidates the rehearsal: RH-1 … RH-6 run again before
Part C.

### Common setup (every new terminal)
```bash
export SG_HOST='u3112-w527ltde781s@giowm1219.siteground.biz' WP_ROOT='~/www/cms.magnetomarketing.co/public_html' RB="$HOME/Documents/projects/magneto/backups/release" REPO="$HOME/Documents/projects/magneto/web-app-GrapgQL" GQL='https://cms.magnetomarketing.co/graphql'; mkdir -p "$RB"
SITE=$(cat "$RB/canonical-site.txt" 2>/dev/null); export SITE; [ -n "$SITE" ] && echo "SITE=$SITE" || echo "SITE not set yet: run A0.2g first"
sg() { ssh -i ~/.ssh/siteground_magneto_v2 -p 18765 "$SG_HOST" "cd $WP_ROOT && $*"; }
```
- `WP_ROOT` keeps a literal `~`, which the **server** shell expands (5a pattern).
- `SITE` is the canonical frontend host. A0.2g decides it once and saves it to `$RB/canonical-site.txt`. Every later
  step (A4, C-1, C-14) reads it from there.

**Rules for every production session:**
- Quiet window: nobody edits production content.
- Check that the address bar shows `cms.magnetomarketing.co/wp-admin` before each admin action.
- **Never open an EN original in the editor and click Update**, except in the steps that say so: C-3, C-5 and C-7.
- **Never choose "Translate"** in the Translation Dashboard (it creates an ATE job). "Translate Everything
  Automatically" stays OFF (`WP-SETUP.md:61`).
- Don't edit ACF fields on the new FR/ES posts: the loads fill them.
- **STOP** = no further production action. Keep the output and send the file to the Architect.

### Part A — the 18 production FR/ES posts (by Sun 11-22)

#### A0. Discovery (read-only, ≈ 20-30 min)
**A0.1 Save the read-only inventory script** (laptop only). Paste the Appendix A heredoc once. Its last line must
print `read-only: OK`.

**A0.2g Canonical frontend host. Run this first: it sets `SITE` for every route check.**
Each host is followed through its redirects to the URL it finally serves.
```bash
APEX=$(curl -s -o /dev/null -L -m 20 -w '%{url_effective}' https://magnetomarketing.co/); WWW=$(curl -s -o /dev/null -L -m 20 -w '%{url_effective}' https://www.magnetomarketing.co/)
{ echo "== A0.2g frontend domain"; for h in https://magnetomarketing.co https://www.magnetomarketing.co; do curl -s -o /dev/null -m 15 -w "%{http_code} $h -> %{redirect_url}\n" "$h/"; done; echo "apex ends at: $APEX · www ends at: $WWW"; } 2>&1 | tee "$RB/A0-domain-$(date +%Y%m%d-%H%M).txt"
if [ -n "$APEX" ] && [ "$APEX" = "$WWW" ]; then SITE="${APEX%/}"; export SITE; echo "$SITE" > "$RB/canonical-site.txt"; echo "canonical SITE=$SITE"; else SITE=; echo "STOP: apex and www end at different URLs (or none). Send the A0-domain file to the Architect."; fi
```
- **Expected:** one host returns 200, the other a 301/308 to it, both end at the same URL, and the last line is
  `canonical SITE=https://…`.
- **On STOP:** run A0.2 anyway. Its route and sitemap checks are skipped.
- **A0 result (fact, 2026-11-19):** `307 https://magnetomarketing.co -> https://www.magnetomarketing.co/`,
  `200 https://www.magnetomarketing.co`; `canonical SITE=https://www.magnetomarketing.co`. The 307 instead of a
  301/308 is D3 (A0.3). Both hosts end at the same URL, so `SITE` is valid.

**A0.2 Run discovery, all into one file** (after A0.2g, in the same terminal).
```bash
OUT="$RB/A0-production-inventory-$(date +%Y%m%d-%H%M).txt"
FIELDS='databaseId slug status title language { code } translations { databaseId language { code } }'
{
echo "== canonical SITE: ${SITE:-(not set)}"
echo "== A0.2a options / versions"; sg "wp option get home; wp option get siteurl; wp core version; php -v | head -1; wp cli version"
echo "== A0.2b plugins"; sg "wp plugin list --fields=name,status,version --format=csv"
echo "== A0.2c WPML post-type sync"; sg "wp eval 'echo wp_json_encode( apply_filters( \"wpml_setting\", null, \"custom_posts_sync_option\" ) ), PHP_EOL;'"
echo "== A0.2d inventory"; sg "wp eval-file -" < "$RB/inventory.php"
echo "== A0.2e check-translations (expected now: every row FAIL, no translation)"; sg "wp eval-file -" < "$REPO/scripts/phase-5c/check-translations.php"
for L in en fr es; do
  echo "== A0.2f GraphQL $L, language filter (public, published only)"
  R=$(curl -s -m 20 "$GQL" -H 'content-type: application/json' -d "{\"query\":\"{ pages(first: 50, where: { language: \\\"$L\\\" }) { nodes { $FIELDS } } projects(first: 50, where: { language: \\\"$L\\\" }) { nodes { $FIELDS } } }\"}"); echo "$R"
  case "$R" in *'"errors"'*) echo "!! A0.2f: language filter returned errors for $L; the fallback below covers it";; esac
done
echo "== A0.2f-fallback1: no language filter (WPML returns EN nodes; their translations list the FR/ES IDs)"
R=$(curl -s -m 20 "$GQL" -H 'content-type: application/json' -d "{\"query\":\"{ pages(first: 100) { nodes { $FIELDS } } projects(first: 100) { nodes { $FIELDS } } }\"}"); echo "$R"
case "$R" in *'"errors"'*)
  echo "== A0.2f-fallback2: core fields only"
  curl -s -m 20 "$GQL" -H 'content-type: application/json' -d '{"query":"{ pages(first: 100) { nodes { databaseId slug status title } } projects(first: 100) { nodes { databaseId slug status title } } }"}'; echo;;
esac
if [ -n "$SITE" ]; then
  echo "== A0.2h live routes on $SITE"; for u in / /services /packages /projects /about-magneto /contact /privacy-policy /projects/fashion-company-ecommerce /projects/shamaniccas-ecommerce /projects/trepied-trepied-ca /fr /es/services /esto-no-existe; do curl -s -o /dev/null -w "%{http_code} $u\n" "$SITE$u"; done
  echo "== A0.2i sitemap on $SITE"; curl -s "$SITE/sitemap.xml" | grep -o '<loc>[^<]*</loc>'
else
  echo "== A0.2h / A0.2i SKIPPED: no canonical SITE (see A0.2g)"
fi
echo "== A0.2j generalSettings"; curl -s -m 20 "$GQL" -H 'content-type: application/json' -d '{"query":"{ generalSettings { url } }"}'; echo
} 2>&1 | tee "$OUT"
```
About A0.2f:
- **Fact (local, 2026-11-19, same WPML GraphQL 5.4.0):**
  - the language filter returns the FR/ES nodes (F-2);
  - fallback 1 returns 8 EN pages and 3 EN projects, each with its `translations`;
  - fallback 2 returns 11 nodes;
  - an invalid argument produces an `errors` key, which the `case` test detects.
- **Fact (production, A0 2026-11-19, WPML GraphQL 5.4.0):** the language filter works. `fr` and `es` each return
  only `privacy-policy`, with no `errors` key. The fallbacks were not needed.
- The SQL inventory (A0.2d) remains the authoritative source; GraphQL is the public cross-check.

**A0.3 Expected (anything else → note it; the Architect classifies it in rev 0.3).**

| Item | Expected |
|---|---|
| `home` / `siteurl` | `http://cms.magnetomarketing.co` (F-5) |
| core / PHP | core 7.1.5; PHP **8.2.36** (CLI; rev 0.3, D1) |
| plugins | F-6: production 20, all active, including `sg-ai-studio` 1.3.3 (D4); `svg-support` active |
| sync option | `"page":"1"`, `"project":"1"` |
| posts, EN | pages home, about-magneto, services, packages, projects, contact, carte, privacy-policy; 3 projects; IDs per F-1 |
| posts, FR/ES | **only** privacy-policy 575 (fr) / 578 (es), with the trid of 573 |
| `_icl_lang_duplicate_of meta rows` | `0` |
| EN repeater rows | A-3 (confirmed) |
| `display_order` on EN projects | `(empty)` (F-8) |
| `media <10 files>` | `MISSING` (F-7); attachments 186, max ID 528 |
| check-translations | 13 rows `FAIL … no fr|es translation`, `0/13 PASS`; info rows 14-17 FAIL; `media WARN rows: 0` |
| domain (A0.2g, run first) | apex **307** → `https://www.magnetomarketing.co/`, www 200 (D3); `canonical-site.txt` = `https://www.magnetomarketing.co` |
| live routes (on the canonical `SITE`) | **200 (9):** `/`, `/services`, `/packages`, `/projects`, `/about-magneto`, `/contact` and the 3 cases. **404 (4):** `/privacy-policy`, `/fr`, `/es/services`, `/esto-no-existe` (D2; the baseline) |
| sitemap | **8** `<loc>`: `/`, `/about-magneto`, `/services`, `/projects`, `/contact` + the 3 project URLs. `/packages`, `/carte`, `/privacy-policy` absent (D2; the baseline) |
| generalSettings | `"url":"http://cms.magnetomarketing.co"` |

**A0 result (production, read-only, 2026-11-19 16:50 UTC; rev 0.3).** Every row above now matches A0. Four rows were
amended from rev 0.2.2:
- **D1 PHP: environment drift, accepted, not material** (judgment and evidence at F-6). Production 8.2.36; rev 0.2.2
  expected 8.2.35; local stays 8.2.35.
- **D2 live baseline: an expectation error in rev 0.2.2, not a production problem.** The Architect confirms
  Mauricio's reading:
  - Fact: the CMS has `privacy-policy` 573 published (A0.2d), yet the live route returns 404.
  - Fact: the live Production deployment is commit `55d4350` (PR #14, Phase 4), and its build manifest has no
    `privacy-policy` route (F-13). Every later merge (5c, 5f, the privacy route, the consent banner) was never
    promoted. `master` `src/app/sitemap.xml/route.ts:12` lists `/privacy-policy`; the live sitemap is the older
    code.
  - Fact: the live build was built with `ENABLED_LOCALES` = `en` (prerendered paths `/en` only, F-13), so `/fr` and
    `/es/services` return 404.
  - Consistent with V-8, which expects `/privacy-policy` in the sitemap only after the release.
  - Fact (code): `/packages` is not in the static paths on `master` either (`route.ts:12`), so it stays absent after
    the release unless the separate `/packages` PR merges (§B4 note). V-8 doesn't require it. `/carte` has no route
    (Known debt). Estimate from the code: 9 `<loc>` after the release (6 static + 3 projects), 10 with that PR.
  - Assumption: the baseline holds only while the Production deployment is the one recorded at A0.5. Any promotion
    before C-13 changes it, and C-1.5 then stops.
- **D3 apex 307: recorded, not fixed here.** It doesn't affect this runbook: A0.2g's criterion (both hosts end at the
  same URL) holds, and every check uses `SITE`. It belongs with the Phase 7 items (hreflang, per-locale sitemap, the
  http `siteurl`), as a canonical-host / SEO setting. Assumption: it is a Vercel Domains redirect setting, not code.
- **D4 plugins: an accepted gap.** `sg-ai-studio` 1.3.3 exists in production only (F-6; RH-2 step 2).

EN media today (fact, A0.2d). C-3 and C-7 replace these, and restoring B0 brings them back:
- home: `image`=463; `service_0_service_icon`=74, `service_1_service_icon`=69; `testimonials_0..3_thumb` =
  105 / 528 / 105 / 105;
- services: `Image` 134 / 138 / 142 / 145 / 148 / 151 / 473; `icon` 74 / 69 / 97 / 101 / 82 / 154 / 476 (rows 1-7).

**Not transcribed into rev 0.3 (unmeasured in this spec; the A0 files hold them):**
- the `wp cli` version, local WP core;
- the EN `modified` times (A4 and C-1.3 compare against the A0 file itself);
- A0.5: the Production deployment ID (the commit is recorded in F-13); the Vercel env values (F-13: reported, not
  measured).

**A0.4 Privacy pages (save; the Architect reads it).**
```bash
curl -s -m 20 "$GQL" -H 'content-type: application/json' -d '{"query":"{ en: pages(first:1, where:{language:\"en\", name:\"privacy-policy\"}) { nodes { databaseId status modified title content } } fr: pages(first:1, where:{language:\"fr\", name:\"privacy-policy\"}) { nodes { databaseId status modified title content } } es: pages(first:1, where:{language:\"es\", name:\"privacy-policy\"}) { nodes { databaseId status modified title content } } }"}' > "$RB/A0-privacy-$(date +%Y%m%d-%H%M).json"
```

**A0.5 Vercel (read only).** Deployments → the current **Production** deployment. Write its ID, commit and date in
`$RB/notes.md`, together with the Production and Preview values of `ENABLED_LOCALES` and `NEXT_PUBLIC_GA_ID` (names
and whether they are set; GA ID only).

**A0.6** Tell the Architect the file names. rev 0.3 fills in IDs, titles and counts the same day.

**Batch 1 may start before rev 0.3 only if A0 matches A0.3 exactly.** rev 0.3: A0 did not match exactly (D1-D4),
so **this no longer applies. Batch 1 waits until rev 0.3 is Approved.** The first Part A action after that is §A1
step 1, the backup before pilot 1.

#### A1. Backups (Part A)
1. Before pilot 1: Site Tools → Security → Backups → **Create Backup** `release-A-before-<yyyymmdd-hhmm>`, then:
   ```bash
   F="$RB/prod-A-before-$(date +%Y%m%d-%H%M).sql"; sg "wp db export -" > "$F" && ls -l "$F" && tail -n 1 "$F" && shasum -a 256 "$F"
   ```
   Expected: a few MB and `-- Dump completed on …`. Otherwise **STOP**.
2. Before batch 5 (the first ES batch): the same with `prod-A-before-es-…`.

**Rollback (any STOP that needs it):**
```bash
sg "wp db import -" < "$RB/prod-A-before-<…>.sql" && sg "wp cache flush"
```
Then Site Tools → Dynamic Cache → Flush. Re-run A0.2: it must equal the A0 file.

#### A2. The two creation paths

**Path P — pages: Translation Management → Duplicate → Translate independently.** Used for rows 1-9, 16, 17 and 18.
1. **WPML → Translation Management** → **Translation Dashboard** tab.
2. Filters: *Type* = **Pages**, source language English → **Filter**.
3. Tick **only** the source page. Check its title and slug in the row.
4. Language options below the list: the **Lang** row → **Duplicate content**; the other language → **Do nothing**.
5. Click the action button (**Duplicate**). Wait for the success notice.
6. **Pages** → admin-bar language switcher → **Lang** → open the new page (**Edit**).
7. WPML **Language** box → **Translate independently** → confirm. The box must no longer say the page is a
   duplicate. If the button is missing, **STOP**.
8. **Title** = the table's Title.
9. **Permalink → Edit**: the slug must be the table's Slug (the EN slug). If you see `-2`, set it back → OK.
10. Publish box: Status **Published**.
11. Touch no ACF field and not the "Synchronise translations" checkbox. **Update** once. Close the tab.

**Path J — case posts: the projects list "+".** Used for rows 10-15.
1. **Projects** → admin-bar language switcher → **English**.
2. In the source project's row, the WPML language columns show the FR / ES flags. Click the **"+"** under **Lang**.
3. The **WordPress editor** opens with an empty **Lang** post linked to the EN original (`WP-SETUP.md:72`: native
   editor). **If the WPML Advanced Translation Editor opens instead, close it without saving and STOP.**
4. **Title** = the table's Title.
5. Don't click "Copy content from English". Touch no ACF field.
6. **Permalink → Edit**: WordPress proposes a slug from the title (e.g. `dangel-wellness`, `trepied`). **Replace it
   with the table's Slug** (the EN slug) → OK.
7. Click **Publish** once. Close the tab.
8. A path-J post never carries `_icl_lang_duplicate_of`. Its Copy rows (challenges, solutions, results, images) must
   equal EN in the batch check (F-4 prints `rows (target/EN)`). If `images` is `-` or below EN:
   1. **STOP** that item;
   2. Trash and delete the post (below);
   3. recreate it with path P (Type = Projects).

   The loader can't grow a repeater that has an image sub-field (amendment 3).

**If an item goes wrong (before any load; the posts are invisible):**
- Wrong title or slug: fix it in the same post and Update. The rule "never save FR/ES after load" doesn't apply yet.
- Wrong language, not linked, can't detach, or rows not equal to EN:
  1. Pages / Projects → that language → **Trash** → Trash tab → **Delete Permanently**;
  2. re-run the batch check;
  3. redo the item.
- An EN `modified` time changed, or the live site changed: **STOP** → restore the batch's backup (§A1).
- You clicked **Translate** by mistake: WPML → Translation Management → **Translation Jobs** → cancel the job. No post
  exists until a job completes.

#### A3. The checklist (18 items, 6 batches)
Row numbers keep 5c (1-13) and 5c-rest (14-17). Row 18 is new (F-2).

Rules behind the values:
- **Slug = the EN slug.**
- Titles:
  - pages = the dictionary nav labels (D-6 (a));
  - cases = the export's hero heading (D-6 (a), 5c-rest §8 T5 / T6);
  - home and FR projects = D-8 A.
- EN IDs are F-1's; rev 0.3 confirms them.

| # | Batch | Path | Type | Source EN slug (ID) | Lang | Title | Slug |
|---:|---:|---|---|---|---|---|---|
| 1 | 1 (pilot P) | P | page | `services` (34) | fr | Services | `services` |
| 10 | 2 (pilot J) | J | project | `fashion-company-ecommerce` (270) | fr | Dangel Wellness | `fashion-company-ecommerce` |
| 2 | 3 | P | page | `packages` (36) | fr | Forfaits | `packages` |
| 3 | 3 | P | page | `about-magneto` (32) | fr | À propos | `about-magneto` |
| 4 | 3 | P | page | `contact` (41) | fr | Contact | `contact` |
| 16 | 3 | P | page | `home` (2) | fr | Accueil | `home` |
| 18 | 3 | P | page | `projects` (38) | fr | Réalisations | `projects` |
| 11 | 4 | J | project | `shamaniccas-ecommerce` (224) | fr | Shamanicca | `shamaniccas-ecommerce` |
| 14 | 4 | J | project | `trepied-trepied-ca` (498) | fr | Trépied | `trepied-trepied-ca` |
| 5 | 5 | P | page | `services` (34) | es | Servicios | `services` |
| 6 | 5 | P | page | `packages` (36) | es | Paquetes | `packages` |
| 7 | 5 | P | page | `about-magneto` (32) | es | Sobre Magneto | `about-magneto` |
| 8 | 5 | P | page | `contact` (41) | es | Contacto | `contact` |
| 9 | 5 | P | page | `projects` (38) | es | Proyectos | `projects` |
| 17 | 5 | P | page | `home` (2) | es | Inicio | `home` |
| 12 | 6 | J | project | `fashion-company-ecommerce` (270) | es | Dangel Wellness | `fashion-company-ecommerce` |
| 13 | 6 | J | project | `shamaniccas-ecommerce` (224) | es | Shamanicca | `shamaniccas-ecommerce` |
| 15 | 6 | J | project | `trepied-trepied-ca` (498) | es | Trépied | `trepied-trepied-ca` |

**Numbered sequence:**
1. A1 backup.
2. Batch 1, then check.
3. **Pilot gate P:** item 1 `PASS`, `dup_of none`, EN `modified` unchanged.
4. Batch 2, then check.
5. **Pilot gate J:** item 10 `PASS`, rows equal to EN including `images`, `dup_of none`.
6. Batch 3, then check.
7. Batch 4, then check. **FR is complete** (FR never depends on ES).
8. ES backup.
9. Batch 5, then check.
10. Batch 6, then check. Send the final file to the Architect.

Each post takes about 6-8 min.

#### A4. Check after each batch (read-only, ≈ 3 min)
```bash
N=1; L=fr   # per batch: N=1..6; L=fr for batches 1-4, es for 5-6
{
  sg "wp eval-file - lang=$L" < "$REPO/scripts/phase-5c/check-translations.php"
  sg "wp eval-file -" < "$RB/inventory.php"
  for u in / /services /projects /projects/trepied-trepied-ca /fr /es/services /esto-no-existe; do curl -s -o /dev/null -w "%{http_code} $u\n" "$SITE$u"; done
  curl -s "$SITE/sitemap.xml" | grep -c '<loc>'
} 2>&1 | tee "$RB/A-batch$N-$L-$(date +%Y%m%d-%H%M).txt"
```
**Live "= A0"** (rev 0.3, A0.3): `200` for `/`, `/services`, `/projects`, `/projects/trepied-trepied-ca`; `404` for
`/fr`, `/es/services`, `/esto-no-existe`; sitemap count `8`.

| After | check-translations | inventory | Live |
|---|---|---|---|
| Batch 1 | `#1 PASS … "Services" … dup_of none`; `1/6 PASS` | item 1: fr, EN 34's trid, `publish`, `dup_of=none`; every EN `modified` = A0 | = A0 |
| Batch 2 | `#10 PASS … "Dangel Wellness"`; rows `project_data_* 3/3 4/4 3/3 · images 5/5`; `2/6 PASS` | item 10 as above | = A0 |
| Batch 3 | rows 1-4 PASS; `#16 PASS (info) … "Accueil"`; `5/6 PASS` | + items 2-4, 16, 18. Row 18 is checked **only** here: `projects` fr, EN 38's trid, "Réalisations" | = A0 |
| Batch 4 | `6/6 PASS`; `#14 PASS (info) … "Trépied"`; `media WARN rows: 0 (info rows 14-17: 0)` | 9 FR posts; dup rows `0` | = A0 |
| Batch 5 | rows 5-9 PASS; `#17 PASS (info) … "Inicio"`; `5/7 PASS` | + 6 ES posts | = A0 |
| Batch 6 | `7/7 PASS`; `#15 PASS (info)`; `media WARN rows: 0` | **18** FR/ES content posts + 2 privacy; dup rows `0`; EN unchanged | = A0 |

Also required on every row:
- no `(checklist title: …)` suffix;
- `rows (target/EN)` equal on every Copy repeater.

**STOP** on any of:
- a FAIL on an item of the batch;
- `dup_of` ≠ none;
- a title or slug difference;
- rows ≠ EN;
- an EN `modified` change;
- a live status or sitemap count ≠ A0 (the line above; the sitemap count is `8`).

**Part A done** = batch 6 matches. The Architect records "Part A PASS" in rev 0.3.

### Part B — preparation before release day

#### B1. Production media (Mon 11-23; Mauricio, ≈ 30-40 min; after Part A, before the rehearsal dump)
Its own backup: `F="$RB/prod-media-before-$(date +%Y%m%d-%H%M).sql"; sg "wp db export -" > "$F" && tail -n 1 "$F"`.

**Rules:**
- Admin-bar language = **English** throughout. An attachment uploaded under FR / ES belongs to that language.
- Upload the files **from** `~/Local Sites/magneto-cms-2/app/public/wp-content/uploads/2026/11/`, so the names match
  F-7.
- Upload only; **don't attach the files to any post or field** (that happens on release day).

| ☐ | File | Then set in Media → the attachment | Used on release day by |
|---|---|---|---|
| ☐ M-1 | `magneto-hero-phone-1.png` | Title `magneto-hero-phone`; Alt empty | C-3 home hero |
| ☐ M-2 | `ico-layout-template.svg` | Title `ico-layout-template`; Alt empty | C-3 featured row 1; C-7 Services row 1 icon |
| ☐ M-3 | `ico-wrench.svg` | Title `ico-wrench`; Alt empty | C-3 featured row 2; C-7 Services row 2 icon |
| ☐ M-4 | `ico-shield-check.svg` | Title `ico-shield-check`; Alt empty | C-3 featured row 3; C-7 Services row 3 icon |
| ☐ M-5 | `magneto-build-1.jpg` | Title `magneto-build`; Alt empty | C-7 Services row 1 image |
| ☐ M-6 | `magneto-fix.jpg` | Title `magneto-fix`; Alt **`Illustration of a website problem being repaired`** | C-7 Services row 2 image |
| ☐ M-7 | `magneto-care-1.jpg` | Title `magneto-care`; Alt empty | C-7 Services row 3 image |
| ☐ M-8 | `ico-languages.svg` | Title `ico-languages`; Alt empty | C-7 Services row 5 icon |
| ☐ M-9 | `ico-calendar-check.svg` | Title `ico-calendar-check`; Alt empty | C-7 Services row 6 icon |
| ☐ M-10 | `ico-chart-no-axes-column.svg` | Title `ico-chart-no-axes-column`; Alt empty | C-7 Services row 7 icon |

Steps:
1. **Media → Add New** (English).
2. Drop the 10 files.
3. Open each attachment and set Title and Alt per the table. Click **Update** if you changed anything.

**Check (read-only):**
```bash
sg "wp eval-file -" < "$RB/inventory.php" | grep '^media ' | tee "$RB/B1-media-$(date +%Y%m%d-%H%M).txt"
```
- Expected: 10 lines `media <file>: <id>:en[,<id>:fr,<id>:es]`. The EN ID is required. WPML may add FR / ES copies
  (it did locally: 703 / 704 for 702).
- **Write the 10 EN IDs in `notes.md`.**
- Also open `$SITE` → unchanged, since nothing references the files yet.

**STOP and roll back** if:
- a file is renamed (`-2`, `-scaled`): delete it and re-upload, or tell the Architect;
- an SVG is refused: check that svg-support is active; don't change any setting without telling the Architect;
- an attachment shows language fr / es: delete it and re-upload in English.

Rollback: Media → delete the uploaded attachments **permanently**, or restore `prod-media-before-…`.

**§B1 result (measured by Mauricio; rev 0.4, review 3b).** The 10 release media exist with their EN IDs and no
EN-side duplicates. Attachment counts in production:

| Point | Attachments | Max ID |
|---|---:|---:|
| A0 (before Part A, F-1) | 186 | 528 |
| After Part A (2026-11-19) | 234 | 684 |
| After §B1, and today (2026-11-25) | 288 | 750 |

- **Part A +48: explained.** WPML creates attachment translations for the project images as the path-J posts are
  created.
- **§B1 +54 where 30 were expected** (10 files × 3 languages). **Open: +24 in §B1, cause unknown.** Nothing references
  the extra records. Recorded, no action before release (Post-release list PR-2).

#### B2. Loader production mode (Dev; D-R2 approved with conditions)
Change only the host guard of `scripts/phase-5c/load-content.php` (`:37-41` and the header comment `:1-17`).
**Every other guard is untouched and runs exactly as today:**
- backup required, `.sql`, < 3 h (`:55-69`);
- source sha (`:84-87`);
- targets (`:186-202`);
- row rules, read-back, probe.

The runbook's second 0-change dry-run stays a required step.

1. The guard logic moves into a pure function in a new file, `scripts/phase-5c/target-guard.php`:
   `p5c_target_guard( ?string $target, string $home_url ): ?string`. It returns `null` (allowed) or the abort message.
   The loader requires it and calls it first, before any other guard. The allowed pairs are exact, after
   `untrailingslashit`:

   | `target=` | `home_url()` must equal |
   |---|---|
   | absent | `http://magneto-cms-2.local` (unchanged default) |
   | `production` | `http://cms.magnetomarketing.co` (F-5) |
   | `rehearsal` | `http://magneto-prod-rehearsal.local` (§B3; D-R2a) |

   Anything else aborts: an unknown or empty `target`, case variants, or a host / target mismatch. **A production host
   with no `target` aborts.** No flag or env var overrides this.
2. The first log line is `TARGET <local|production|rehearsal> · home_url <…> · lang <…> · DRY-RUN|REAL RUN`.
3. **Committed tests:** `scripts/phase-5c/target-guard.test.php`, a plain PHP script (no WordPress). Run it with
   Local's PHP 8.2.35 (`php scripts/phase-5c/target-guard.test.php`) and record the binary path, as in the 5c-rest
   report `:327`. It exits non-zero on any failure and covers at least:
   1. no target + local host → allowed;
   2. **no target + production host → abort**;
   3. no target + rehearsal host → abort;
   4. `production` + production host → allowed (also with a trailing `/`);
   5. `production` + local host → abort;
   6. `production` + `https://cms.magnetomarketing.co` → abort (exact match);
   7. `rehearsal` + rehearsal host → allowed;
   8. `rehearsal` + production host → abort;
   9. `PRODUCTION`, `prod` and `` (empty) → abort.
4. **Integration proof (scratchpad stub harness, as 5c AC-3):** with the guard aborting, the write log is empty, and
   no other guard's output changes.
5. Gate: `php -l` on the three PHP files; the completion gate; lint ≤ 65 / 76.
6. Mauricio runs a local `lang=en|fr|es dry-run` → `0 changes (0 appended rows)` each (no regression).
7. B2 is proven on real WordPress by the rehearsal (§B3 RH-4).

**The release bundle** (after B2 is merged; Mauricio):
```bash
SHA=$(git -C "$REPO" rev-parse --short=12 origin/master); echo "$SHA" >> "$RB/notes.md"
git -C "$REPO" archive --format=tar.gz -o "$RB/bundle-$SHA.tar.gz" "$SHA" scripts/phase-5c docs/content
for f in docs/content/magneto-copy-en.md docs/content/magneto-copy-fr-CA.md docs/content/magneto-copy-es.md scripts/phase-5c/load-content.php scripts/phase-5c/target-guard.php scripts/phase-5c/check-translations.php scripts/phase-5c/content/en.json scripts/phase-5c/content/fr.json scripts/phase-5c/content/es.json; do printf '%s  %s\n' "$(git -C "$REPO" show "$SHA:$f" | shasum -a 256 | cut -d' ' -f1)" "$f"; done | tee "$RB/bundle-$SHA.sha256"
```
- The `.md` hashes must equal the pins: en `364f661f…`, fr-CA `b79f5ff7…`, es `737b0084…`.
- The same bundle is used by the rehearsal (§B3) and by production (C-0).
- **Any later change to `scripts/phase-5c` or `docs/content` means a new bundle and a new rehearsal.**

#### B3. Rehearsal on a copy of production (D-R3; Wed 11-25 – Fri 11-27)
This rehearsal replaces every expectation drawn from local numbers. It runs the whole of Part C (C-1 … C-9) on a
restored production dump, with the F-6 plugins except `sg-ai-studio`, on PHP 8.2.x. That is not identical to
production (D1, D4; RH-2 steps 1-2). It also proves B2 before B2 ever targets production.

**RH-0 Preconditions (sequencing, see "Order of operations"):**
- **Part A PASS: all 18 FR/ES posts exist in production.**
- **§B1 done: the 10 media files exist in production.**
- B2 merged; the bundle built.

**The dump must be taken after the 18 posts and the media exist, never before.** A dump without them gives a rehearsal
that aborts at the first missing translation (`load-content.php:186-189`) or that doesn't match production.

**Content freeze: from RH-1 until C-14.** No production content or media edit at all. Any edit means RH-1 … RH-6 run
again.

**RH-1 Verify, then dump (read-only on production):**
```bash
RHC="$RB/RH1-predump-check-$(date +%Y%m%d-%H%M).txt"
{ sg "wp eval-file - lang=fr" < "$REPO/scripts/phase-5c/check-translations.php"; sg "wp eval-file - lang=es" < "$REPO/scripts/phase-5c/check-translations.php"; sg "wp eval-file -" < "$RB/inventory.php"; } 2>&1 | tee "$RHC"
```
- **Expected:** `6/6 PASS` and `7/7 PASS`; info rows 14-17 PASS; row 18 present; dup rows `0`; 10 `media … : <id>:en`
  lines (none `MISSING`). Otherwise **STOP**: the dump would not contain the release state.
- Then dump:
  ```bash
  RHF="$RB/prod-rehearsal-source-$(date +%Y%m%d-%H%M).sql"; sg "wp db export -" > "$RHF" && tail -n 1 "$RHF" && shasum -a 256 "$RHF" | tee -a "$RB/notes.md"
  ```
- Write the dump time in `notes.md`: **the freeze starts now.**

**RH-2 The rehearsal site (Local; it never touches production):**
1. Local → **+** → create a site named **"Magneto Prod Rehearsal"**, domain **`magneto-prod-rehearsal.local`**,
   PHP **the highest 8.2.x that Local offers**, recorded in `notes.md`; production is 8.2.36 (D1). Use the same web
   server and MySQL as "Magneto CMS 2".
2. Plugins = the F-6 set. Copy `wp-content/plugins/` from "Magneto CMS 2" (same versions since 2026-11-19), then
   check that `wp plugin list` in the new site's shell = A0.2b **minus `sg-ai-studio`** (19 plugins).
   - **Documented, accepted gap (D4):** production runs `sg-ai-studio` 1.3.3, a SiteGround-only plugin that Local
     cannot run. Mauricio's decision: it stays active in production, and the rehearsal runs without it.
   - After the import (step 3), the dump's `active_plugins` still names it. Expected: WordPress deactivates the
     missing plugin on this copy only, with a notice. Production is untouched.
3. In the new site's **Open site shell**: import, then **replace every production CMS URL with the rehearsal URL
   (D-R2a)**.
   - The rehearsal site must never hold a link, redirect or `home` / `siteurl` that points at
     `cms.magnetomarketing.co`. If it did, its admin would send the browser to the real production admin.
   - `wp search-replace` handles PHP-serialized values (`--precise`).
   - `guid` is skipped (the WordPress convention; it is never used as a link).
   - The `.sql` file itself is not modified.
   ```bash
   wp db import "<RHF path>"
   wp search-replace 'https://cms.magnetomarketing.co' 'http://magneto-prod-rehearsal.local' --all-tables --precise --skip-columns=guid --report-changed-only
   wp search-replace 'http://cms.magnetomarketing.co' 'http://magneto-prod-rehearsal.local' --all-tables --precise --skip-columns=guid --report-changed-only
   wp search-replace 'cms.magnetomarketing.co' 'magneto-prod-rehearsal.local' --all-tables --precise --skip-columns=guid --report-changed-only
   wp search-replace 'cms.magnetomarketing.co' 'magneto-prod-rehearsal.local' --all-tables --precise --skip-columns=guid --dry-run
   wp option get home; wp option get siteurl
   wp cache flush
   ```
   - The three passes, in order:
     1. full https URLs;
     2. full http URLs (the stored `home` / `siteurl`, F-5);
     3. any remaining bare host (protocol-relative `//cms…` or JSON-escaped `https:\/\/cms…` values).
   - **Expected:** the dry-run (line 5) ends with `Success: 0 replacements to be made.` and both options print
     `http://magneto-prod-rehearsal.local`. Otherwise **STOP**: don't open the rehearsal admin.
   - Contact email addresses (`…@magnetomarketing.co`) and frontend links (`www.magnetomarketing.co`) don't contain
     `cms.magnetomarketing.co` and stay as they are.
   - Before every rehearsal admin action, the address bar must show `magneto-prod-rehearsal.local/wp-admin`.
4. If WPML asks whether the site **moved** or is a **copy**, answer **copy / development site**. **Never** "moved",
   and never register or unregister a key on this site. If the prompt is unclear: **STOP**.
5. Media files are not needed: the attachment IDs exist in the dump, and the admin picks them by name.

**RH-3 The bundle on the laptop:**
```bash
mkdir -p "$RB/rehearsal/$SHA" && tar -xzf "$RB/bundle-$SHA.tar.gz" -C "$RB/rehearsal/$SHA"
```
In the rehearsal shell, the loader is `wp eval-file "$RB/rehearsal/$SHA/scripts/phase-5c/load-content.php" target=rehearsal …`
(the same files as production).

**RH-4 B2 proofs on real WordPress (rehearsal shell):**
- `… load-content.php lang=en dry-run` (no target) → aborts with the host message.
- `… target=production lang=en dry-run` → aborts (host ≠ production).
- `… target=rehearsal lang=en dry-run` → runs. Before C-3 it is expected to abort at `home/en … service`
  ("content has 3 rows, EN has 2") (see C-1.5).

**RH-5 Part C on the rehearsal:**
- Run C-1 … C-9 in order, with the admin steps in `http://magneto-prod-rehearsal.local/wp-admin` (check the address
  bar).
- Backups: `wp db export ~/Documents/projects/magneto/backups/release/rehearsal/<step>.sql`.
- `target=rehearsal` everywhere.
- Each output goes to `$RB/rehearsal/RH-C<n>-<what>.txt`.
- C-10 … C-14 (privacy, Vercel, promote) are not rehearsed.

**RH-6 Dev (read-only, local hosts only):**
1. **Expected table:** every C-step dry-run line (`<post>/<lang>: N changes (M appended rows), K unchanged`, the run
   total, the `+ append` and `↺ copy-sync` lines, the media report) is copied into the Dev report as the release-day
   "Expected". Cross-check against F-11 (11 appends per language); explain any difference.
2. **Equality with the approved local state:** a GraphQL read-back of the rehearsal site against the local CMS, on
   all 27 posts × languages of the content files, by `language` + `name`. This is the same comparison as 5c-rest AC-7
   (render-filter normalization only). Expected: 0 mismatches. Also:
   - FR/ES home rows 3 / 2;
   - Trépied 3/4/6;
   - `display_order` 10 / 20 / 40 on all 9 projects;
   - titles;
   - Services and home media by EN-original **file name** (IDs differ from local).
3. Any difference means **no-go** until it is explained.

**RH-7** Keep the rehearsal site until 12-09 (after the last possible release date, D-R11), then delete it (it holds production user data).

**§B3 result (rev 0.4; RH-6 section of `docs/reports/release-runbook.md`, 2026-11-25): PASS, 0 mismatches.**
- 762 loaded values = the content files; 969 leaves rehearsal = local (except IDs); FR/ES home 3 / 2; Trépied 3/4/6;
  `display_order` 10 / 20 / 40 on all nine projects; titles; home, Services and project media by EN-original file name.
- Run in release order after a second pass: the first-pass `RH-C8-*` / `RH-C9-*` files ran without C-7 and are
  superseded; every figure comes from the restored post-C-6 state with C-7, C-8b and C-9b.
- **Conditions (EIGHT):** PHP **8.2.35** against production's 8.2.36 (D1), and **without `sg-ai-studio`** (D4).
- **Raw-only difference (EIGHT):** 20 FR `wysiwyg` values where local renders the apostrophe as `&rsquo;` and the
  rehearsal as `&#8217;`. That is wptexturize render output, not stored content, and the 5c-rest AC-7 normalization
  removes it. Any release-day comparison (G-2, V-4) uses the same normalization.

#### B4. Other preparation (go/no-go inputs)

| # | Item | Who | By | Done when |
|---|---|---|---|---|
| P-1 | rev 0.3 Approved (D-R6 reviewed, IDs filled) | Mauricio + Senior Architect | Thu 11-19 or Fri 11-20 (before Part A) | Status Approved |
| P-2 | 5f launch ACs on the Preview with `G-N2YZ6SG2WM`; GA Developer-traffic filter **Active** ≥ 36 h before (5f D-F4). **Partly closed (rev 0.4, reported by Mauricio 2026-11-25):** the GA **Internal Traffic** and **Developer Traffic** data filters exist with state **Active**, and the internal-traffic IP rule is published. **Remaining:** the 5f launch ACs AC-L1 / AC-L2 / AC-L3 on the Preview | Mauricio | Sun 11-29 | 5f AC-L1/L2/L3 Preview recorded |
| P-3 | Privacy (G-1…G-7; G-8 for ES), for every locale to enable: the production Version A text (F-14) confirmed as the final Notion text; the **Version B §5** ready (needed only for GA-off, C-10); for a fallback-date release (D-R11), the corrected effective and last-updated dates ready (R-14). FR and ES published with 3 December 2026 (F-19) | Mauricio | Mon 11-30 | texts ready |
| P-4 | 5c-rest AC-10 (FR-CA / ES approval) closed. **Closed (fact, rev 0.5):** approved 2026-11-28, commit `14598b1` | Mauricio | Mon 11-30 | recorded in the 5c-rest report |
| P-5 | Release deployment: every launch PR merged with its preview checked (WORKFLOW); the `master` deployment ID noted | Mauricio | Mon 11-30 | ID in `notes.md` |
| P-6 | Dev access for release day (D-R5): a Claude Code allow rule limited to `curl` **POST/GET to `https://cms.magnetomarketing.co/graphql`**, with no cookie, no `Authorization` header and no other production URL. It is added on release day and removed after C-14 | Mauricio | Wed 12-02 | rule text in `notes.md` |
| P-7 | Staged-deployment proof (rev 0.5, D-R12; procedure below). Decides Path S or Path F for C-12 / C-13 | Mauricio | Wed 12-02 | `$RB/P7-*.txt`; path in `notes.md` |

**Separate PR, not part of this runbook (Mauricio, 2026-11-19):** add `/packages` to the sitemap route's static
paths.
- The Dev does it as its own small PR (one entry in `src/app/sitemap.xml/route.ts`, its own spec or brief), with its
  preview checked, merged before P-5 (Mon 11-30).
- Not merged by P-5 → it moves to Phase 7 and doesn't hold the release.
- **Merged (fact, rev 0.5):** PR #51, 2026-11-25; `/packages` is in `staticPaths` (`route.ts:12` on `origin/master`).
  V-8 expects 10 `<loc>`.
- `/carte` stays out until its route exists (post-launch).
- Reason: crawlers read the sitemap on day one, and adding the entry later costs a re-crawl delay.

**P-7 Staged-deployment proof (Wed 12-02; Mauricio, ≈ 40 min; D-R12; nothing public changes).** It proves on this
project and plan what F-17 documents. Run it only after D-R12 is approved; otherwise C-12 / C-13 run as Path F.
1. Read and record in `notes.md` (no change to any setting):
   - Settings → **Git** → Production Branch (O-4);
   - Settings → **Deployment Protection** → the level (O-5);
   - Settings → **Environments → Production → Branch Tracking** → the "Auto-assign Custom Production Domains" state.
     Leave it as it is: Path S doesn't need it (`--skip-domain` acts per deployment);
   - the Current Production deployment ID. It must equal the C-0 baseline (A0.5, commit `55d4350`). Different → R-15:
     stop and tell the Architect.
2. CLI, run with `npx` (no install, no `package.json` change):
   ```bash
   npx --yes vercel@latest --version     # record the printed version in notes.md as VCLI; C-12 uses exactly this version
   VCLI=<that version>; npx --yes "vercel@$VCLI" login
   ```
3. Run C-12 Path S steps 1-3, with `--meta purpose=p7-proof` in place of `--meta releaseSha=…`. Production
   `ENABLED_LOCALES` is still absent, so this build is **EN only**. That is expected, and must stay so (C-11 rule).
4. Checks, all recorded in `$RB/P7-<yyyymmdd-hhmm>.txt`:
   1. the deployment: Environment **Production**, state **Staged** (not Current), no custom domain;
   2. the live site unchanged: C-12 step 5 (`/privacy-policy` and `/fr` → `404`) and the Current ID unchanged;
   3. C-12 step 6 (access), then on `$STAGED`: `/` → `200`, `/privacy-policy` → `200`, `/fr` → `404` (EN-only build);
   4. its build log: **0** lines with `invalid JSON (status: 202)` (R-16); record the build duration (it feeds the
      window);
   5. the deployment's **⋯** menu offers **Promote**. Open the menu, read it, and **close it without clicking**.
5. **Never promote the proof deployment.** Delete it afterwards (Deployments → ⋯ → Delete), so C-13 can't pick it by
   mistake. It was never Current, so the Instant Rollback chain is unchanged (R-18).
6. Result:
   - all pass → **Path S** on release day. Write it in `notes.md`;
   - any failure → **Path F**, and tell the Architect;
   - **4.2 fails (the live site changed):** Instant Rollback at once (§C-R0 step 1), record it, tell the Architect.
     The C-0 ID must then be re-read;
   - **4.4 finds a `202`:** the build IP is not whitelisted (R-16). Mauricio contacts SiteGround (ticket 5179514)
     before release day. This blocks both paths, because every build reads the CMS.

**GNG-0, Tue 12-01:**
- Part A PASS, §B1 done, B2 merged;
- **RH-6 0 mismatches** (met 2026-11-25, rev 0.4);
- P-1 … P-5 done, and rev 0.4 approved;
- G-8: **decided** (Mauricio, 2026-11-25, rev 0.4). ES ships; `ENABLED_LOCALES` = `en,fr,es`, subject only to the
  ES-only contingency below;
- 5e in or out (G-4b if in);
- the effective date holds. The production privacy pages already say **3 December 2026** (F-14, F-19). On a
  fallback-date release (D-R11), C-10 must correct the dates in all three pages before C-13 (R-14).

Any "no": the release moves to the fallback date, **Sat 12-05** (D-R11; last possible Tue 12-08, before the 12-09
event). **No Part C write happens before GNG-0.**

**GNG-0 ES-only contingency (decided by Mauricio, 2026-11-25; review 3d).** Spanish remains the plan of record.
- **Condition:** every other GNG-0 input passes, and the **only** blocker is ES: P-3's ES privacy text or P-4's ES copy
  approval.
- **Then:** the release still goes on **Thu 12-03 with `ENABLED_LOCALES` = `en,fr`**. ES is enabled in a later
  deployment once its inputs close. Mauricio records the contingency and its reason in `notes.md` at GNG-0.
- **Any non-ES blocker** still moves the whole release to the fallback date (D-R11).
- What changes on 12-03 if it is invoked: C-11 sets `en,fr` in Production **and Preview** (so C-12 previews what is
  promoted); C-9 still runs (D-R8); in V-2 the 10 `/es` URLs return **404**; V-6 covers EN and FR only.
- This is a GNG-0 contingency, not a restored Plan B: C-11's default stays `en,fr,es`.

### Part C — release day (Thu 12-03)
- Quiet window, at a low-traffic hour.
- Outputs: `| tee "$RB/C<n>-<what>.txt"`.
- **"Expected" = the RH-6 table** (report section "Expected table"; per-post lines there). The totals, measured on the
  production copy in release order (rev 0.4), replace every local-derived expectation:

  | Step | Expected total | Other |
  |---|---|---|
  | C-4 EN dry-run | 186 changes, 11 appended, 38 unchanged | 11 `+ append` |
  | C-6 EN dry-run | as C-4 | the probe line differs from C-4's (C-5 `display_order` Copy; report "C-5 probe drift") |
  | C-6 EN run | 66 fields written, 186 changes, 11 appended; every read-back line `ok` | **exits non-zero:** probe `FAIL` per the C-6 exception |
  | C-6 dry-run 2 | 0 / 0, 237 unchanged | terminal observation, no output file; corroborated by `RH-C7-en-dryrun2.txt` |
  | C-7 EN dry-run | 8 changes, 0 appended, 229 unchanged | services only: `intro_body_html` + 7 `description_html` |
  | C-7 EN run | 2 fields written, 8 changes, 0 appended, read-back ok | probe identical |
  | C-7 dry-run 2 | 0 / 0, 237 unchanged | |
  | C-8 FR dry-run | 189 changes, 9 appended, 42 unchanged | 9 `+ append`; 10 `↺ copy-sync`; 41 `media ok`, 0 WARN |
  | C-8 FR run | 72 fields, 189 changes, 9 appended, read-back ok | probe identical |
  | C-8 dry-run 2 | 0 / 0, 240 unchanged | |
  | C-9 ES dry-run | 188 changes, 9 appended, 43 unchanged | as FR (ES home 29 / 7 against FR 30 / 6) |
  | C-9 ES run | 72 fields, 188 changes, 9 appended, read-back ok | probe identical |
  | C-9 dry-run 2 | 0 / 0, 240 unchanged | |

  Media IDs on release day are production's own; compare counts and `media ok` against `WARN`, not IDs.
- **⚠** marks irreversible effects.

Helpers (every new terminal, after the common setup):
```bash
REL='$HOME/magneto-release/<SHA>'; BK='$HOME/magneto-release/backups'   # single quotes: the server expands $HOME
load() { sg "wp eval-file $REL/scripts/phase-5c/load-content.php target=production $*"; }
dump() { sg "wp db export $BK/$1 && ls -l $BK/$1" && scp -i ~/.ssh/siteground_magneto_v2 -P 18765 "$SG_HOST:magneto-release/backups/$1" "$RB/" && shasum -a 256 "$RB/$1"; }
```

**Restore (every rollback):**
```bash
sg "wp db import $BK/<name>.sql && wp cache flush"
```
Then Site Tools → Dynamic Cache → **Flush**. Fallback: `sg "wp db import -" < "$RB/<name>.sql"`.

**C-0 Window open (≈ 15 min).**
1. Upload the bundle:
   ```bash
   scp -i ~/.ssh/siteground_magneto_v2 -P 18765 "$RB/bundle-$SHA.tar.gz" "$SG_HOST:"
   ssh -i ~/.ssh/siteground_magneto_v2 -p 18765 "$SG_HOST" "mkdir -p magneto-release/$SHA magneto-release/backups && tar -xzf bundle-$SHA.tar.gz -C magneto-release/$SHA && rm bundle-$SHA.tar.gz && cd magneto-release/$SHA && sha256sum docs/content/*.md scripts/phase-5c/*.php scripts/phase-5c/content/*.json"
   ```
2. In `notes.md`, record:
   - the start time;
   - the current Production deployment ID (the Instant Rollback target);
   - `SHA`;
   - the media IDs (§B1).
3. Stop if a server hash differs from `bundle-$SHA.sha256`.

**C-1 Preflight (read-only, ≈ 20 min). Gate G-1.**
1. `sg "wp option get home; wp plugin list --fields=name,status,version --format=csv; php -v | head -1"`.
   Expected: `http://cms.magnetomarketing.co`, the F-6 production list (20, including `sg-ai-studio` 1.3.3),
   PHP 8.2.36 (D1). A version difference is handled at two levels (D-R10):
   - **STOP the release** if the version changes on any of `sitepress-multilingual-cms`, `acfml`, `wpml-graphql`,
     `wp-seo-multilingual`, `wpml-string-translation`, `advanced-custom-fields-pro`, `wp-graphql`, `wpgraphql-acf`
     or `svg-support`; if any of these is inactive or missing; if `classic-editor` is inactive or missing (its
     version changes are in the next level); or if PHP leaves the 8.2 branch (8.3, 8.4).
   - **Don't stop; record it in `notes.md` and tell the Architect** for a PHP patch inside 8.2.x, or a version change
     in any other plugin (`wordpress-seo`, `enable-cors`, `sg-ai-studio`, `disable-media-sizes`,
     `simple-image-sizes`, `wpgraphql-ide`, `post-type-switcher`, `post-types-order`, `classic-editor`,
     `all-in-one-wp-migration`, `add-wpgraphql-seo`).
   - Any other difference in step 1 (the `home` value, a plugin added) follows the table's "Stop if".
2. Schema: run the query below. Expected: no `errors`; `a` has `service`, `b` has `testimonials`, `c` has
   `displayOrder` and `images`.
   ```bash
   curl -s -m 20 "$GQL" -H 'content-type: application/json' -d '{"query":"{ a: __type(name:\"HomeFeaturedServices\") { fields { name } } b: __type(name:\"HomeTestimonialsSection\") { fields { name } } c: __type(name:\"ProjectsProjectData\") { fields { name } } }"}'
   ```
3. Run check-translations `lang=fr` / `lang=es` and the inventory. Expected:
   - `6/6` and `7/7` PASS; info rows 14-17 PASS; row 18 OK;
   - dup rows `0`;
   - the media lines = `notes.md`;
   - **every `modified` time ≤ the RH-1 dump time (content freeze, A-5).**
4. `load lang=en dry-run` → the same abort as RH-4: `home/en … service`, content 3 vs EN 2.
5. Live baseline: the A0.2h + A0.2i lines. Expected = A0.3 (rev 0.3): 9 × `200`; 4 × `404`, including
   `/privacy-policy`; sitemap 8 `<loc>` without `/privacy-policy`.

| | |
|---|---|
| Stop if | anything differs. |
| Rollback | none (nothing written). |

**G-1:** all as expected → enter the write window.

**C-2 Master backup B0 (≈ 10 min).**
1. Site Tools → Backups → `release-before-<yyyymmdd-hhmm>`.
2. `dump prod-release-before-$(date +%Y%m%d-%H%M).sql`.

Stop if either is missing. **Keep B0 ≥ 30 days.**

**C-3 D-9 B on the EN home (admin, ≈ 15 min). ⚠ Live EN changes start here (F-12).** Rules: one Update, no
reordering, backup C-2 first (D-R4).

Pages → English → **Home** → Edit:
1. *Hero* → **Image** = `magneto-hero-phone-1.png` (M-1).
2. *Featured services*:
   - row 1 *Service icon* = `ico-layout-template.svg`;
   - row 2 = `ico-wrench.svg`;
   - **Add Row** at the end → row 3 icon = `ico-shield-check.svg`.
   
   Row 3 text stays empty (the EN load fills it).
3. *Testimonials*: remove **row 4**, then **row 3** ("−"). **Never drag.** Rows 1-2: remove the *Thumb* image (×).
4. Touch nothing else, and not "Synchronise translations". **Update** once. Close.

| | |
|---|---|
| Expected | "Page updated". |
| Stop if | an error, or a reorder. |
| Rollback | Restore B0. |

**C-3a Live look on the old frontend (≈ 10 min). Recorded.**
Why this step exists:
- From C-3 on, production EN content is the new one, but the live frontend is still the old build until C-13.
- So the live site renders new content in the old layout.

What to do:
1. Flush both caches (`sg "wp cache flush"` + Dynamic Cache).
2. Wait ≥ 60 s (ISR, F-15).
3. On the **canonical `SITE`** (`canonical-site.txt`), open these pages at 1440 and 375 px:
   - `/`;
   - `/services`;
   - `/projects/fashion-company-ecommerce`.
4. Take a full-page screenshot of each and save it as `$RB/C3a-<page>-<width>.png`.
5. Note in `notes.md` what you see.

**Expected (assumption, not yet observed; the rehearsal has no frontend):**
- **Home:**
  - the new hero image;
  - **three** featured cards where there were two. The third card has an icon but **no text until C-6** (the EN
    load fills it);
  - **two** testimonials where there were four, without photos;
  - the rest of the page is unchanged.
- **Services and the case page:** unchanged at this point.
  - The case titles change at C-5.
  - The body copy changes at C-6.
  - The Services media changes at C-7.

**Stop if the live site looks broken.** That is a stop condition in its own right. "Broken" means any of:
- a non-200 status;
- an error page;
- overlapping or clipped sections;
- horizontal scroll at 375;
- a missing section;
- a card or testimonial layout that collapses.

Expected-but-odd states, like the empty third card until C-6, are not "broken". Record them.

**On stop: the abort path (§C-R0)**, i.e. restore B0. Don't try to fix the layout on release day.

**Window rule (C-3 → C-13).** Keep the C-3 to C-13 window as short as possible.
- Start C-3 only when all of these hold:
  - C-0 … C-2 are done;
  - P-3 (privacy texts) and P-5 (release deployment) are ready;
  - the Vercel env values for C-11 are written down;
  - the C-12 / C-13 path (S or F, from P-7) is written in `notes.md` (rev 0.5).
- No breaks and no other work during the window.
- **Expected ≈ 3.5 h. Limit: 5 h from the C-3 Update** (adjustable at GNG-0). If C-13 can't be done within the
  limit, take the abort path.
- Repeat the C-3a look at G-2 (after the EN load and the Services media), and record it as `C3a-G2-…`.

**C-4 §7 follow-up (≈ 10 min).**
1. `sg "wp cache flush"` + Dynamic Cache flush.
2. check-translations fr / es: rows 16 / 17 show `service 3/3 · testimonials 2/2` and
   `media ok service.service_icon (3 rows)`.
3. `load lang=en dry-run` = Expected C-4.

| | |
|---|---|
| Stop if | the counts ≠ 3 / 2, any abort, or the totals ≠ Expected. |
| Rollback | Restore B0. |

**C-5 Titles, then display order by EN admin saves (D-R9; ≈ 20 min). ⚠ Live case titles change.**
1. `dump prod-release-titles-$(date +%Y%m%d-%H%M).sql`.
2. Slugs (expected `fashion-company-ecommerce`, `shamaniccas-ecommerce`, `trepied-trepied-ca`):
   ```bash
   sg "wp post get <EN270> --field=post_name; wp post get <EN224> --field=post_name; wp post get <EN498> --field=post_name"
   ```
3. Titles (5c-rest §8 T1-T3):
   ```bash
   sg 'wp post update <EN270> --post_title="Dangel Wellness"'
   sg 'wp post update <EN224> --post_title="Shamanicca"'
   sg 'wp post update <EN498> --post_title="Trépied"'
   ```
4. **Display order, one admin save per EN project, in this order: Dangel 10, Shamanicca 20, Trépied 40.**
   Projects → English → the project → Edit:
   1. *Display order* = the value;
   2. touch nothing else: not the title, not the permalink, no row, no image;
   3. **Update** once and close;
   4. right after each save, run `sg "wp post get <ID> --field=post_name"`. **It must still be the EN slug** (F-10
      slug episode).
   
   WPML Copy carries the value to FR/ES (F-8).
5. `sg "wp post list --post_type=project --post__in=<EN270>,<EN224>,<EN498> --fields=ID,post_title,post_name,post_status"`
   and the inventory. Expected:
   - the new titles, unchanged slugs, `publish`;
   - `display_order=10/20/40` on the EN projects **and on their FR/ES translations**.
6. check-translations fr / es still PASS.

| | |
|---|---|
| Stop if | a slug or status changed, a FR/ES `display_order` ≠ EN, or a FAIL appears. |
| Rollback | Restore `prod-release-titles-…`, or B0. |
| Why before C-6 | The admin saves re-format the EN `project_description` and add empty Copy meta (F-10). The EN load right after restores the HTML, and that re-format is already in the rehearsal's C-6 Expected. |

**C-6 EN load (≈ 20 min). ⚠ The live EN body copy changes.**
1. `B=prod-release-en-$(date +%Y%m%d-%H%M).sql; dump $B`
2. `load lang=en dry-run` = Expected C-6. Cross-check: 11 `+ append` lines, no `media WARN`.
3. `load lang=en backup=$BK/$B`. Expected: 66 `wrote` lines, every read-back line `ok`, `(appended)` marks.
   **This step exits non-zero, and that is expected (rev 0.4):** it ends with `FAIL values of fr/es posts changed`
   and `Error: 1 read-back check(s) failed. Restore with: …`. Cause: WPML Copy carries the seven `serviceGroup`
   values and the Packages `sections` counter to FR/ES as the EN load writes them (F-11; RH-6 report "C-6 probe").
   **Do not run the printed `Restore with:` hint** when the C-6 exception below holds.
4. Flush both caches.
5. `load lang=en dry-run` → `0 changes (0 appended rows)`, 237 unchanged.

**C-6 exception: continue** if, and only if, all of these hold:
1. the only `FAIL` line is `values of fr/es posts changed`;
2. every read-back line is `ok`;
3. the probe delta is **exactly**: `page/services/fr` and `page/services/es` 85 → 92; `page/packages/fr` and
   `page/packages/es` 71 → 72; the other 14 entries byte-identical. IDs and hashes are production's own: compare which
   entries changed and their counts;
4. step 5 prints `0 changes (0 appended rows)` on every post.

| | |
|---|---|
| Stop if | totals ≠ Expected, an abort, a read-back failure other than the C-6 exception, **any probe change other than the exact delta above** (another entry, another count, or a hash change on an entry whose count didn't change), or the second dry-run ≠ 0. |
| Rollback | Restore `$B`, or B0. |

**C-7 Services images and icons (D-7 B; admin, ≈ 25 min).**
1. `dump prod-release-svcmedia-$(date +%Y%m%d-%H%M).sql`.
2. Pages → English → **Services** → Edit. No row added, deleted or reordered; no text.

   | Row | *Image* | *Icon* |
   |---|---|---|
   | 1 | `magneto-build-1.jpg` | `ico-layout-template.svg` |
   | 2 | `magneto-fix.jpg` | `ico-wrench.svg` |
   | 3 | `magneto-care-1.jpg` | `ico-shield-check.svg` |
   | 4 | empty | `icon-target.svg` |
   | 5 | empty | `ico-languages.svg` |
   | 6 | empty | `ico-calendar-check.svg` |
   | 7 | empty | `ico-chart-no-axes-column.svg` |

   **Update** once. Close.
3. Flush both caches.
4. check-translations fr / es: rows 1 and 5 show `media ok services.Image (7 rows)` and
   `media ok services.icon (7 rows)`.
5. `load lang=en dry-run` = Expected C-7: the re-format on `services` only (`intro_body_html` + 7
   `description_html`). Then:
   - `load lang=en backup=$BK/prod-release-svcmedia-….sql`;
   - flush;
   - dry-run → 0 / 0.
6. **Probe (rev 0.4):** the C-7 load's probe baseline is its own "before" line, taken fresh. It is **not** compared with
   C-6's "after": the step 2 save copies the 14 Services media IDs to FR 582 / ES 644, so the FR/ES Services hash
   changes between C-6 and C-7 while the count stays 92 (F-10). The C-7 load itself must leave the probe
   byte-identical (rehearsal: identical).
   The step 2 save also adds empty Copy meta and drops two Yoast analysis keys (F-10); a meta diff shows them, and they
   are not a stop.

| | |
|---|---|
| Stop if | a `media WARN`, any change ≠ Expected, or any probe change during the C-7 load. |
| Rollback | Restore `prod-release-svcmedia-…`. |

**G-2 (EN complete).** All of these must hold:
- the Dev's read-only GraphQL read-back (D-R5) of EN matches the content files;
- the live EN routes return 200;
- the repeated C-3a look is not broken;
- the window is within its limit.

**Go** → FR. **No-go** → the abort path (§C-R0).

**C-8 FR load (≈ 20 min; invisible).** The C-6 sequence with `lang=fr`:
1. dump `prod-release-fr-…`;
2. dry-run = Expected C-8 (**9** `+ append`, 10 `↺ copy-sync`, no `media WARN`; F-11 rev 0.4);
3. run, flush;
4. dry-run 0 / 0;
5. check-translations fr 6/6.

Rollback: restore `prod-release-fr-…`. EN is unaffected (the probe shows it).

**C-9 ES load (≈ 20 min; invisible; D-R8).** The same with `lang=es`; Expected C-9 (9 `+ append`). Rollback:
restore `prod-release-es-…`.

**C-10 Privacy §5: verify; edit only for GA-off or a fallback-date release (≈ 5 min verify; ≈ 15 min with an edit).**
The production pages already carry the Version A (GA) §5, dated 3 December 2026 (F-14, A0.4).
1. Re-run A0.4. Expected for every locale to enable, **GA on, 12-03**: equal to F-14. That is `publish`; the GA §5,
   i.e. the content contains "Privacy choices" / "Choix de confidentialité" / "Opciones de privacidad"; no Version B
   text; no "BORRADOR" / "DRAFT"; dates = G-3 (3 December 2026). **No edit.**
2. Edit only in these cases. In admin, open that locale's privacy page, change only what the case requires, using
   the **final Notion** text (P-3), and Update once. FR/ES admin edits are allowed here (privacy §6).
   - **GA off (Version B):** replace §5 with the Version B §5. Otherwise the policy describes analytics that
     don't run.
   - **Release on the fallback date (D-R11):** correct the effective date and the last-updated date in **all three** pages (R-14). They
     are corrected here, inside the window and after B0, so the content freeze (RH-1 → C-14) holds and an abort's B0
     restore reverts them.
3. Re-check with step 1, against the edited expectation (Version B §5 and/or the corrected dates).

Effect on the window: with GA on at 12-03, C-10 drops from ≈ 15 to ≈ 5 min. The C-3 → C-13 expectation (≈ 3.5 h) and
the 5 h limit are unchanged; a GA-off or fallback-date release keeps ≈ 15 min.

| | |
|---|---|
| Stop if | the text can't be made right. Then launch as Version B: §5 → Version B (step 2) and **unset** `NEXT_PUBLIC_GA_ID` in Production and Preview at C-11 (it is already set, F-13; 5f §9 `phase-5f-analytics-consent.md:334`). On the fallback date, dates that can't be corrected → abort path (§C-R0). |
| Rollback | WP revisions. |

**C-11 Vercel env (≈ 10 min). Only after C-9 is done (rev 0.5).** Settings → Environment Variables. First write the
current Production and Preview values of `ENABLED_LOCALES` and `NEXT_PUBLIC_GA_ID` in `notes.md` ("absent" is a
value): they are the restore values (§C-R0).

Production `ENABLED_LOCALES` is set here and nowhere earlier. Set before C-9, any Production build (an unplanned one,
R-15, or P-7) would build the FR/ES routes before the FR/ES content is loaded.
1. **Production:**
   - `ENABLED_LOCALES`: expected **absent** before the change (fact, rev 0.5, F-13; absent builds EN only,
     `src/i18n/config.ts:16-18`). **Add** it with the value **`en,fr,es`** (G-8; `en,fr` only if GNG-0 recorded the
     ES-only contingency, §B4). If it is present before the change, with any value, record the value and tell the
     Architect before continuing: it was set early;
   - `NEXT_PUBLIC_GA_ID`: **verify** that it is set and equals `G-N2YZ6SG2WM` (already set, F-13). No change. Missing or
     different → stop; Mauricio decides the value before C-12;
   - **GA off only** (C-10 "Stop if"): **unset** it. Left set, the build would ship the tag and banner under a Version B
     policy.
2. **Preview: set `ENABLED_LOCALES` = `en,fr,es`** (`en,fr` under the ES-only contingency).
   - Fact (rev 0.5): it was absent in Preview too. Mauricio set it on 2026-11-28, and a Preview build verified it
     (35/35 with `/fr` and `/es` paths, F-19). So it should already read `en,fr,es`: then no change. Absent or any
     other value → set it, and record that it had changed.
   - The GA ID = the Production value. **GA off only:** unset it here too (5f §9 `:334`).
   - Path S builds with the Production values only. Preview matters for Path F (C-12F) and for every later preview.
3. `ALLOW_UNTRANSLATED_LOCALES` is absent in every scope.
4. "Automatically expose System Environment Variables" is on.

Rollback: restore the `notes.md` values. For Production `ENABLED_LOCALES` that means **deleting** the variable
(absent), not setting `en`. Nothing is built yet.

**C-12 / C-13: two paths (rev 0.5, F-17).** Promoting a Preview deployment rebuilds it with the Production variables,
so rev 0.4's C-12 checked a build that would not be the one going live.
- **Path S (default; D-R12 approved and P-7 passed):** a staged production deployment, built with the Production
  variables and no domain, checked at its generated URL, then promoted by domain reassignment **without a rebuild**.
  The build that goes live is the build that was checked.
- **Path F (fallback; P-7 failed or not run, or D-R12 rejected):** check a Preview, promote it (a rebuild), check the
  live site within a **fixed 15-minute budget**, and Instant Rollback on any failure. Its exposure is stated in C-13F.

The path is in `notes.md` before C-3 (window rule). Don't switch from S to F inside the window except where a step
says so.

**C-12 Path S — staged production deployment (≈ 30-40 min including the build; P-7 measured the build time). Gate
G-3.**
1. Variables (in the common-setup terminal):
   ```bash
   git -C "$REPO" fetch origin && FESHA=$(git -C "$REPO" rev-parse origin/master); echo "FESHA=$FESHA" | tee -a "$RB/notes.md"
   VCLI=<the version recorded at P-7>; VD="$RB/vercel-$FESHA"
   ```
   `FESHA` must equal the P-5 commit in `notes.md`. Different → **stop** (`master` moved after P-5).
2. A clean export of that commit, and the link:
   ```bash
   mkdir -p "$VD" && git -C "$REPO" archive --format=tar "$FESHA" | tar -x -C "$VD"
   ls -a "$VD" | grep -xE '\.env|\.env\.local|\.env\.production(\.local)?|\.vercel' && echo "STOP: env file or old link in the export" || echo "export clean"
   ( cd "$VD" && npx --yes "vercel@$VCLI" link --yes --project magneto-web-agency-site )
   ```
   - `git archive` writes tracked files only. `.env.local` is untracked, so it can't be uploaded. The `.vercel` link
     folder is created in `$VD`, never in the repo.
   - Expected: `export clean`, and the link names `magneto-web-agency-site` (F-13). Another project → **stop**.
3. The staged deployment:
   ```bash
   ( cd "$VD" && npx --yes "vercel@$VCLI" deploy --prod --skip-domain --meta releaseSha="$FESHA" ) 2> "$RB/C12-deploy.log" | tee "$RB/C12-staged-url.txt"
   STAGED=$(tail -n 1 "$RB/C12-staged-url.txt"); echo "STAGED=$STAGED"
   ```
   `stdout` is the deployment URL (F-17). A non-zero exit or a failed build → **stop**. Nothing public changed: fix,
   or §C-R.
4. Vercel → Deployments → that deployment. Expected:
   - Environment **Production**, state **Staged** (not Current), no custom domain;
   - Build Logs: `Generating static pages (35/35)` as the Preview (F-19); the prerendered `/en|fr|es/projects/{3 slugs}`
     and `/…/privacy-policy`; no TODO error; **0** lines with `invalid JSON (status: 202)` (R-16).

   Record the deployment ID in `notes.md`. Another page count → **stop** and explain before G-3 (assumption: the same
   variables and 3 projects per locale give the same 35).
5. The live site did not change:
   ```bash
   for u in /privacy-policy /fr; do curl -s -o /dev/null -w "%{http_code} $u (live; expected 404)\n" "$SITE$u"; done
   ```
   And the Current Production ID still equals C-0. A `200` → the staged deployment went live: **Instant Rollback** now
   (§C-R0 step 1) and stop.
6. Access to the generated URL:
   ```bash
   curl -s -o /dev/null -w "%{http_code} $STAGED/\n" "$STAGED/"
   ```
   - `200`: the URL is public; continue.
   - `401` / `403`: Deployment Protection covers it (F-17). In the browser, being logged in to Vercel is enough. For
     `curl`: Settings → Deployment Protection → **Protection Bypass for Automation** → create a secret. Then, in the
     terminal, `read -rs BYPASS; export BYPASS` (typed; never printed, saved or pasted into a file). Revoke it at V-11.
   ```bash
   CH=(); [ -n "${BYPASS:-}" ] && CH=(-H "x-vercel-protection-bypass: $BYPASS")   # every curl on $STAGED adds "${CH[@]}"
   ```
7. Second pass ≥ 60 s after Ready (F-15), on `$STAGED`:
   - V-2: the V-2 loop with `"${CH[@]}"` and `$STAGED` in place of `$SITE`;
   - V-3 and V-4 on the same pages;
   - V-5 (browser), V-6, V-9;
   - V-8 on `$STAGED/sitemap.xml`: 10 `<loc>`, all naming `https://www.magnetomarketing.co` (the canonical host, not the
     staged one; expected);
   - 5f AC-L1 / AC-L2 network checks with the Production ID: no analytics host before Accept, no debug marker. Don't
     count GA Realtime here: V-7 runs on the live domain.

**G-3:** pass → C-13 Path S. Fail → fix, or §C-R. **No promote on a failed check.**

**C-13 Path S — promote without a rebuild (≈ 10 min). ⚠ The release is public.**
1. **Immediately before promoting:** re-read the Current Production deployment ID in Vercel. It must equal the C-0 ID
   in `notes.md`. Different → **stop** and tell the Architect: an unplanned Production build ran (R-15), and the C-0
   Instant Rollback target is in question (R-18).
2. Deployments → the C-12 deployment → **⋯ → Promote** → confirm. CLI equivalent:
   `( cd "$VD" && npx --yes "vercel@$VCLI" promote "$STAGED" )`.
   The dialog must name `www.magnetomarketing.co`. **If it says the deployment will be rebuilt, cancel and stop:** it is
   not the staged deployment.
3. Within 3 min (a promotion job is stale after 3 min, F-17): the Production tile's **Current** ID = **the C-12 ID**.
   - Same ID = no rebuild. That is the check.
   - A different ID → a rebuild ran → continue as **Path F from C-13F step 3**; the 15-minute budget starts now.
4. Record the time and the ID. Smoke on `$SITE` (≤ 2 min): `/`, `/fr`, `/es`, `/privacy-policy` → `200`. Any other
   status → Instant Rollback (§C-R0 step 1).

**Exposure on Path S:** no unchecked build goes public. What C-12 could not check is the production domain itself (DNS,
the apex 307) and runtime CMS calls from another egress IP (R-16). C-14 covers both.

**C-12F Path F — Preview check (≈ 30 min). Gate G-3.** This is rev 0.4's C-12. Preview `ENABLED_LOCALES` =
`en,fr,es` (C-11 step 2).
1. The release `master` deployment (P-5) → **Redeploy** in Preview → Ready. Record the ID.
2. Build log: no TODO error; `Generating static pages (35/35)` (F-19); prerendered `/en|fr|es/projects/{3 slugs}` and
   `/…/privacy-policy` per enabled locale; 0 lines with `invalid JSON (status: 202)` (R-16).
3. On the preview URL, second pass ≥ 60 s: V-2 … V-6 and 5f AC-L2 Preview.

This checks the code with the Preview variables. **It does not check the build that goes live:** C-13F rebuilds it
(F-17).

**G-3:** pass → C-13F. Fail → fix, or §C-R. **No promote on a failed preview.**

**C-13F Path F — promote with a rebuild, verify within 15 minutes (≈ 20-25 min). ⚠ The release is public before it
is checked.**
1. **Immediately before promoting:** re-read the Current Production ID; it must equal C-0, else **stop** (R-15).
2. The C-12F deployment → **⋯ → Promote to Production** → confirm. Vercel rebuilds it with the Production variables.
   The old frontend stays live while it builds, and a failed build changes nothing public.
3. **T0 = the moment the new deployment is Current** (the Production tile shows its ID). Record T0 and the ID.
   **Budget: 15 minutes from T0**, in this order:
   1. the V-2 loop on `$SITE` (≈ 1 min): 30 × `200`, 3 × `404`;
   2. V-3 on `/`, `/fr`, `/es`: `curl -s "$SITE$u" | grep -o '<html[^>]*lang="[^"]*"'` → `en` / `fr-CA` / `es`;
   3. V-4 strings on `/`, `/fr`, `/es` and `/services`;
   4. the new deployment's build log: `35/35`; 0 lines with `invalid JSON (status: 202)`;
   5. in the browser, `/`, `/fr` and `/es` at 375 and 1440 px: not broken (the C-3a definition).
4. **Any failure, or the budget ends before every item passes → Instant Rollback at once** (§C-R0 step 1). On Hobby
   it reaches only the immediately previous deployment (F-17), so the dialog must show the C-0 ID. Then decide per §C-R
   / §C-R0.
5. All pass → C-14 (the full V-checks).

**Exposure on Path F, plainly:** from T0, `www.magnetomarketing.co` serves, in all three locales and with the GA tag and
banner, a build nobody has looked at. If it is broken, visitors and crawlers see it for up to the 15-minute budget plus
about 1 minute for the rollback. The build time itself is not exposure: the old site stays live until T0.

⚠ Public FR/ES and new EN pages; GA collects after Accept.

**C-14 Post-promote verification (≈ 45-60 min). Gate G-4.** On `$SITE`, second pass ≥ 60 s after the promote (Path S)
or T0 (Path F).

**C-14.1 Hero alt fix (≈ 1 min; first, before the V-checks; not a G-4 box; review 3c).** Attachment 748
(`magneto-hero-phone-1.png`, the home hero, §B1 M-1) carries "Illustration of a website problem being repaired", the
alt text of `magneto-fix` (M-6). F-7 / M-1 require an empty alt (confirmed with
`wp post meta get 748 _wp_attachment_image_alt`; found in the rehearsal). The Hero renders the CMS `altText`
(`Hero/index.tsx:96`), so from the promote a screen reader announces the hero as a website being repaired. It runs
after C-13, outside the C-3 → C-13 window and after the last load, so no Expected is affected; it is the one planned
content edit inside the RH-1 → C-14 freeze.
1. `sg "wp post meta update 748 _wp_attachment_image_alt ''"`, then flush both caches.
2. Read-back: `sg "wp post meta get 748 _wp_attachment_image_alt"` prints an empty line.
3. FR/ES copies: `sg "wp eval-file -" < "$RB/inventory.php" | grep '^media magneto-hero-phone-1.png'`. For each FR/ES
   ID listed, run step 2 with that ID. A non-empty alt → record it and tell the Architect (don't change it unasked).
4. Rollback: step 1 with the old text.
It doesn't block G-4.
- [ ] **V-1** The Current Production deployment is the release build; ID recorded (5f AC-L1). **Path S:** its ID = the
  C-12 staged ID (no rebuild), whose log C-12 step 4 checked. **Path F:** its log shows `35/35`, the per-locale
  prerendered paths and 0 `invalid JSON (status: 202)`.
- [ ] **V-2** **200** for `/`, `/fr`, `/es` and, under each prefix, `services`, `packages`, `projects`,
  `about-magneto`, `contact`, `privacy-policy` and the 3 cases (30 URLs). **404** for
  `/esto-no-existe`, `/fr/esto-no-existe`, `/en/services`.
  ```bash
  for p in "" /fr /es; do for r in "" /services /packages /projects /about-magneto /contact /privacy-policy /projects/fashion-company-ecommerce /projects/shamaniccas-ecommerce /projects/trepied-trepied-ca; do u="$p$r"; [ -z "$u" ] && u=/; curl -s -o /dev/null -w "%{http_code} $u\n" "$SITE$u"; done; done; for u in /esto-no-existe /fr/esto-no-existe /en/services; do curl -s -o /dev/null -w "%{http_code} $u\n" "$SITE$u"; done
  ```
- [ ] **V-3** `<html lang>` = `en` / `fr-CA` / `es`; one `h1` per page.
- [ ] **V-4** 0 hits on the V-2 200 pages for:
  - `[FR TEST]`, `[ES TEST]`;
  - `Serving clients worldwide`, `Ready to stop guessing`, `Get Your Free Strategy Call`;
  - `Sales Funnel Development`;
  - `llamada de orientación`;
  - `Book a Strategy Call` outside `<header>`.
- [ ] **V-5** Mauricio, visual check of `/`, `/services` and one case in EN / FR / ES at 375 / 768 / 1440. Check:
  - the hero image;
  - 3 titled cards with distinct icons;
  - 2 testimonials without photos;
  - the Services images and icons;
  - the grid order Dangel → Shamanicca → Trépied;
  - no horizontal scroll.

  **Media IDs differ by environment, by design (rev 0.4).** On the production copy the FR/ES Services rows point at the
  EN attachments themselves (739, 694, …); locally they point at translated attachment copies. Both resolve to the same
  EN-original file, which is what the site renders (`src/utils/wp-media.ts`). A release-day ID comparison against local
  is not a defect; compare by EN-original file name.
- [ ] **V-6** D-L: privacy §7 items 1-5 (6 if 5e) per enabled locale.
- [ ] **V-7** 5f AC-L1 / AC-L2 Production (no analytics host before Accept; no debug marker; the visit in Realtime;
  Reject → no collection); AC-L3 iPhone.
- [ ] **V-8** `/sitemap.xml` lists `/privacy-policy`, `/packages` + 3 project URLs; `/robots.txt` unchanged. Expected
  count: **10** `<loc>` (rev 0.5: PR #51 merged, §B4 note). The check is the line above.
- [ ] **V-9** The booking modal opens and closes on `/contact` per locale. **No submission.**
- [ ] **V-10** `dump prod-release-after-$(date +%Y%m%d-%H%M).sql` + a SiteGround backup `release-after-…`.
- [ ] **V-11** After V-10 is downloaded and hashed: `sg "rm -f $BK/*.sql"`. Delete the bundle on 12-09. Remove the
  P-6 allow rule. If C-12 step 6 created a Protection Bypass for Automation secret, revoke it. Delete `$VD` (the
  export and its `.vercel` link).

**G-4:** every box ticked → done.

#### C-R0. Abort path: cancel the release (D-R6)
This is separate from the per-step rollbacks in §C-R. A per-step rollback undoes one step and continues. **The abort
cancels the release**, and can be chosen at any gate or stop.

**Who decides:**
- **Mauricio, alone.** The Dev or Architect may recommend no-go (G-2, G-3, G-4 evidence) but never decides.
- When in doubt inside the window, abort: the fallback date (Sat 12-05, D-R11) is planned, not a failure.

**The abort, in order** (skip what hasn't happened yet):
1. **Frontend:**
   - before C-13: do nothing; the old frontend stays promoted;
   - after C-13: Vercel → **Instant Rollback** to the C-0 deployment ID (no rebuild).
   - **Hobby (F-17, R-18):** the dialog offers only the immediately previous deployment. If that is not the C-0 ID
     (another Production deployment became Current in between), do step 2 first, then Deployments → the C-0
     deployment → **Redeploy** to Production. That is a rebuild of `55d4350` with the restored variables: minutes,
     and the rebuilt site is checked with C-1.5 before anything else.
2. **Vercel env:** if C-11 ran, restore the pre-C-11 values written in `notes.md` at C-11. Per F-13 (rev 0.5) these
   are: Production `ENABLED_LOCALES` **absent** (restore = delete the variable, not `en`); Preview `en,fr,es` (set
   2026-11-28; leave it); `NEXT_PUBLIC_GA_ID` set in every scope. So the ID
   stays set (or is set back, if C-11 unset it for GA off); rev 0.3's "unset Production `NEXT_PUBLIC_GA_ID`" restored
   nothing and is removed. A set ID collects nothing while the C-0 build is promoted (F-13).
   - Instant Rollback doesn't read the env, so this is for the next build.
3. **CMS:** if any write ran (from C-3), **restore B0** (Restore, §C), then flush both caches. This reverts:
   - the home, titles and `display_order`;
   - every load;
   - the Services media;
   - the C-10 privacy edits (Version B §5, the corrected dates).

   The Part A posts and the §B1 media are in B0, so they stay (invisible).
4. **Verify:**
   - the live A0.2h routes and the A0.2i sitemap on `SITE` equal the C-1.5 baseline (= A0.3: 9 × `200`, 4 × `404`
     including `/privacy-policy`, 8 `<loc>`);
   - check-translations fr / es equal C-1.3.
5. **Record and reschedule:**
   - the reason and the times go in `notes.md`;
   - the release moves to the fallback date, **Sat 12-05** (D-R11; last possible Tue 12-08);
   - **the privacy dates:** the three production pages say 3 December 2026 (F-14), and B0 still holds that date.
     On the fallback date, C-10 step 2 corrects the effective and last-updated dates in all three pages **before C-13** (R-14);
   - **the content freeze continues.** B0 is the RH-1 state if the freeze held (C-1.3), so the rehearsal stays valid
     for the fallback date. Re-run RH only if the cause needs a code or bundle change, or the freeze was broken.

**What an abort costs, by gate:**

| Gate / point | What has happened | Abort steps | Cost |
|---|---|---|---|
| GNG-0 (12-01) | nothing in production | 5 | **free** |
| G-1 (C-1) | nothing written | 5 | **free** |
| C-3a / any stop C-3 … C-9 / G-2 | EN CMS writes; the old frontend shows them | 3, 4, 5 | **cheap**: ≈ 20 min. ⚠ visitors saw the interim EN |
| G-3 (C-12) | + privacy edit, env changed, preview built; nothing new public | 2, 3, 4, 5 | **cheap**: ≈ 30 min |
| G-4 (C-14) | + public FR/ES and new EN; GA collecting | 1, 2, 3, 4, 5 | **expensive**: ≈ 45 min. ⚠ crawled FR/ES URLs return 404; GA hits stay (see the GA row) |

**After C-13, prefer a targeted rollback** (drop one locale, GA reverse order) if only one part is wrong. Abort fully if
the EN experience is broken.

#### C-R. Rollback matrix (D-R6: approved 2026-11-19, with C-3a, §C-R0 and the GA deletion note)

| When | Symptom | Action | Effect |
|---|---|---|---|
| Before C-3 | anything | stop | nothing changed |
| C-3 … C-9 | a stop condition | restore that step's dump, or B0 | live EN back to the dump's state. ⚠ visitors already saw the intermediate EN |
| C-10 … C-12 | privacy, env or preview fails | fix within the window limit (C-3a), or restore env values; no promote | the live old frontend shows the new EN CMS values. Beyond the limit → abort path (§C-R0) |
| After C-13 | FR or ES only broken | drop that locale: Production `ENABLED_LOCALES` without it (`en,es` or `en,fr`) → a new staged deployment (C-12 Path S steps 1-5) → promote (C-13 Path S), or Path F if P-7 failed. A targeted production fix, not a launch option (Plan B withdrawn, rev 0.4) | ⚠ already-crawled FR/ES URLs return 404. ⚠ Hobby: after this promote, Instant Rollback reaches only the release deployment, no longer C-0 (R-18) |
| After C-13 | frontend broken | **Instant Rollback** to the C-0 deployment (no rebuild) | old frontend + new EN CMS values |
| After C-13 | GA wrong | 5f §9 reverse order: unset the ID → redeploy → verify → §5 to Version B. Then, if hits must go: GA **Admin → Data collection and modification → Data deletion requests** (Editor role; by date range) | ⚠ collected hits stay in GA until deleted. **A deletion request is slow:** Google states a grace period before it starts and a completion time measured in weeks, so check Google's current documentation when you file it. **Law 25:** hits collected without valid consent are a collection the policy didn't announce. Record the facts (dates, scope, request ID) and decide on deletion and any incident-register entry with that in mind; that decision is not the Architect's |
| After C-13 | content broken in EN | Instant Rollback **and** restore B0 | the full pre-release state; every release-day CMS change is lost |

#### C-S. Irreversible effects and gates
**Irreversible:**
1. **C-3 onward:** visitors see changed EN content. A restore undoes the data, not what was seen.
2. **Every restore** discards later production changes (hence the freeze and the quiet window).
3. **C-13:** public FR/ES and new EN pages (caches, crawlers).
4. **C-13:** GA collection after Accept, and GA cookies on visitors' devices.
5. **V-11:** deleting the server dumps (the laptop copies and the SiteGround backups remain).

**Gates:**

| Gate | When | Criterion |
|---|---|---|
| GNG-0 | Tue 12-01 | inputs listed under §B4 |
| G-1 | C-1 | read-only preflight |
| C-3a | after C-3 | the live old frontend is not broken; repeated at G-2; window limit 5 h |
| G-2 | after C-7 | EN complete |
| G-3 | C-12 | Path S: the staged production deployment at its generated URL; Path F: the Preview (rev 0.5) |
| G-4 | C-14 | post-promote verification |

#### Post-release list (rev 0.4; not release-day gates)
- **PR-2, §B1 attachments (§B1 result).** +24 in §B1 beyond the 30 expected, cause unknown; nothing references them.
  Investigate, then clean up at most, after a backup. No release-day action.
- (The hero alt fix, first listed here as PR-1, is now C-14.1.)

## Files the Dev may touch
- `scripts/phase-5c/load-content.php`: the host-guard block and the header comment only (§B2). Every other guard is
  unchanged.
- `scripts/phase-5c/target-guard.php` (new): the pure guard function.
- `scripts/phase-5c/target-guard.test.php` (new): the committed guard tests.
- `docs/reports/release-runbook.md` (new). It contains:
  - the B2 proofs and the gate;
  - the RH-6 Expected table and the equality read-back;
  - the read-back of the Part A batch files;
  - the release-day evidence (G-2, V-1 … V-11).

Anything else is out of scope:
- `check-translations.php`, content files, `content.test.ts`, `src/`;
- `.env*`, ADRs, `AGENTS.md`, `CLAUDE.md`;
- any production action.

## Out of scope
- Any production write by an agent. Agent production access outside release day, or beyond read-only unauthenticated
  GraphQL (D-R5).
- Plugin changes (R-12 is closed).
- Brevo / 5e production steps beyond the D-L item 6 check; Phase 7 (hreflang, per-locale sitemap, the http
  `siteurl`, the apex 307 redirect: D3); Phase 8 graphics beyond the approved local media.
- The post-launch Dangel slug change; the contract / cleanup phase; orphan testimonial meta (5c-rest R-8).

## Acceptance criteria
**Part A:**
- [ ] AC-A0: the A0 file and the A0.4 JSON are in `$RB`; rev 0.3 records IDs, plugins and EN row counts.
- [ ] AC-A1: `prod-A-before-*.sql` and `prod-A-before-es-*.sql` end with `-- Dump completed` and have their sha256
  recorded. A SiteGround backup exists before batch 1.
- [ ] AC-A2: batch 4 shows `lang=fr` `6/6 PASS` and batch 6 shows `lang=es` `7/7 PASS`; info rows 14-17 PASS with the
  §A3 titles; `media WARN rows: 0`; every `rows (target/EN)` is equal.
- [ ] AC-A3: the batch 6 inventory lists exactly **18** FR/ES page/project posts outside privacy. Each has the EN
  trid, the EN slug, `publish`, `dup_of=none` and the §A3 title. Row 18 is FR `projects` "Réalisations". Dup meta
  rows `0`.
- [ ] AC-A4: EN `modified` times, live statuses and the sitemap count are equal to A0.

**Part B:**
- [ ] AC-B1: 10 EN attachments, with the names, titles and alt texts of F-7, IDs in `notes.md`; live site unchanged.
- [ ] AC-B2-1: `git diff master -- scripts/phase-5c/load-content.php` touches only the header and the host-guard
  call.
- [ ] AC-B2-2: `target-guard.test.php` passes all cases of §B2 step 3, including **production host + no target →
  abort**.
- [ ] AC-B2-3: the stub-harness integration proof (`writes=0` on a guard abort); `php -l` clean; the completion gate
  passes with lint ≤ 65 / 76.
- [ ] AC-B2-4: Mauricio's local dry-runs `lang=en|fr|es` → `0 changes (0 appended rows)`.
- [ ] AC-P7 (rev 0.5): `$RB/P7-*.txt` records the Production Branch, the protection level, `VCLI`, a Staged Production
  deployment with no domain, the live site unchanged (C-0 ID, `/privacy-policy` and `/fr` 404), 0 `202` lines, and
  the proof deployment deleted. The path (S or F) is in `notes.md`.
- [x] AC-B3-1: RH-4's three real-WordPress proofs, as expected. **Met (rev 0.4, review 3a):** in
  `~/Documents/projects/magneto/backups/release/rehearsal/`: `RH-C4-guard-notarget.txt` (no target → abort: `home_url`
  is `magneto-prod-rehearsal.local`, expected `magneto-cms-2.local`) and `RH-C4-guard-production.txt`
  (`target=production` → abort: expected `cms.magnetomarketing.co`); the `target=rehearsal` runs (every `RH-C*` file)
  prove case 3.
- [x] AC-B3-2: RH-5 C-1 … C-9 pass on the rehearsal site, every loader step ending in `0 changes (0 appended rows)`.
  **Met (rev 0.4):** RH-6 report "Expected table": `RH-C7-en-dryrun2`, `RH-C8b-fr-dryrun2`, `RH-C9b-es-dryrun2` 0 / 0;
  the C-6 second dry-run 0 / 0 by terminal observation (no file), corroborated by `RH-C7-en-dryrun2`. C-6's non-zero
  exit is the C-6 exception.
- [x] AC-B3-3: RH-6 Expected table complete; the read-back against local has 0 mismatches. **Met (rev 0.4):** RH-6
  report "RH-6 result": 762 values and 969 leaves, 0 mismatches (20 raw-only, normalized).

**Part C:**
- [ ] AC-C1: G-1 … G-4 recorded with times.
- [ ] AC-C1a: C-3a screenshots (3 pages × 1440 / 375) and notes in `$RB`; repeated at G-2; the C-3 → C-13 duration
  recorded and within the limit, or the abort recorded per §C-R0.
- [ ] AC-C2: every loader step = Expected; `all read back ok`; probe unchanged; second dry-run 0 / 0.
- [ ] AC-C3: C-4 home `3/3 · 2/2`; C-5 `display_order` 10 / 20 / 40 in EN, FR and ES with slugs unchanged; C-7
  `media ok` rows 1 and 5.
- [ ] AC-C4: V-1 … V-11 ticked; the C-0 and C-13 deployment IDs recorded. Path S: the C-12 staged ID = the C-13
  Current ID. Path F: T0 and the end of the 15-minute budget recorded.

## Decisions

**Decided (Mauricio, 2026-11-19):**
- D-R1: removed (moot; R-12 closed, F-6).
- **D-R2: approved, inside this spec**, with the conditions of §B2.
- **D-R3: approved.** §B3 is its own step, and its totals are the only Expected values.
- **D-R4: approved.** Hero image + thumbnails removed in the D-9 B save (C-3).
- **D-R5: approved.** Read-only, release day only, allow rule scoped to the production GraphQL URL (P-6, F-16).
- **D-R7: approved.** 18 posts.
- **D-R8: approved.** Run the ES load even if ES is disabled at launch.
- **D-R9: three EN admin saves** (C-5 step 4), before the FR/ES loads, under the §8 rules.

  The Architect's view, as asked: a script is not materially safer here. Its advantages are real but small:
  - it fires no `save_post`, so no re-format and no empty Copy meta;
  - it removes the slug risk.

  Those effects are absorbed or caught:
  - the re-format is restored by the C-6 EN load that follows and is part of the rehearsal's Expected;
  - the empty Copy meta is harmless;
  - the slug is checked after every save.

  The admin route also proves the WPML Copy sync of `display_order` to FR/ES before their loads. The rehearsal runs
  the same saves first.

- **D-R2a: approved (Mauricio, 2026-11-19).** `target=rehearsal` → `http://magneto-prod-rehearsal.local`, exact and
  explicit, sharing every other line with `production`. The restored dump has every production CMS URL replaced and
  verified at 0 remaining (RH-2 step 3). Keeping the production URL in the copy was rejected: its admin links and
  redirects would open the real production admin.

- **D-R6: approved (Mauricio, 2026-11-19) with three additions:**
  - C-3a (live look, window rule, "broken" as a stop);
  - §C-R0 (abort path, who decides, cost by gate);
  - the GA deletion and Law 25 note.

- **D-R10: decided (Mauricio, 2026-11-19, rev 0.3). Two levels for version changes at C-1.1.**
  - **Stop the release:** a version change on `sitepress-multilingual-cms`, `acfml`, `wpml-graphql`,
    `wp-seo-multilingual`, `wpml-string-translation`, `advanced-custom-fields-pro`, `wp-graphql`, `wpgraphql-acf`,
    `svg-support`, or one of these inactive or missing; `classic-editor` inactive or missing (not its version
    changes); or PHP leaving the 8.2 branch. `classic-editor` is here because every admin click path (Part A paths
    P / J; C-3, C-5, C-7) assumes it (`WP-SETUP.md:72`). Without it the block editor appears, and those paths no
    longer describe the screen.
  - **Record in `notes.md` and tell the Architect, no stop:** a PHP patch inside 8.2.x, or a version change in any
    other plugin.
  - The comparison list is the F-6 table.
  - Rationale: the rev 0.2.2 wording ("stop if anything differs") turned a routine hosting update into a
    cancellation. SiteGround already raised the PHP patch once without notice (D1).

- **G-8: decided (Mauricio, 2026-11-25, rev 0.4). Spanish ships; Plan B (EN + FR launch) withdrawn.** C-11 sets
  `en,fr,es`. Dropping one locale stays available after C-13 as a targeted rollback (§C-R). **Amended at review (3d):**
  the GNG-0 ES-only contingency (§B4 GNG-0).
- **O-3 (review 3f):** the GA ID is removed from the Vercel Development scope.
- **C-6 probe exception (rev 0.4; Mauricio's brief):** accepted as the measured behaviour of WPML Copy; no loader
  change before the release.

**Decisions needed (rev 0.5; proposed by the Architect, not decided):**
- **D-R11 Fallback date.** rev 0.4's Thu 12-10 is invalid: the site must be live before Mauricio's networking event
  on Wed 12-09.
  - **(a) Sat 12-05 (recommended).** Two days after 12-03, enough for a CMS restore and a small fix; a Saturday is a
    natural quiet window; and it leaves **Tue 12-08 as a last attempt** before 12-09. Cost: SiteGround support
    (R-16) and Mauricio's own availability on a weekend; the content freeze runs two more days.
  - **(b) Tue 12-08.** More time for a fix, but no attempt left before 12-09: a second failure misses the event.
  - Both: the privacy pages' 3 December 2026 dates must be corrected at C-10 (R-14); the rehearsal stays valid while
    the freeze holds (§C-R0 step 5).
- **D-R12 Path S via the Vercel CLI.** Mauricio runs `npx vercel@<pinned version>` (P-7, C-12, C-13) from an export
  outside the repo. No `package.json` or lockfile change, so this is not a project dependency in the sense of ADR or
  hard rule 6; it is a new tool in the release procedure, hence proposed here.
  - **(a) Path S with the CLI (recommended):** documented for all plans (F-17); the build that goes live is the build
    checked; no project setting changes. Cost: a Vercel login on the laptop, ≈ 40 min for P-7.
  - **(b) Change the project's Production Branch to `master` and turn off "Auto-assign Custom Production Domains":**
    a staged deployment from the dashboard on the next push. Rejected two days out: it changes the release process in
    `WORKFLOW.md` and needs a push to create the deployment.
  - **(c) Path F only:** no new tool; accepts the C-13F exposure (≤ 15 min + ≈ 1 min of an unchecked public build,
    R-17).

**Open:** O-4 and O-5 (P-7 reads both). rev 0.3's D-R10 is taken.

No ADR is needed:
- no new dependency, routing or data-model change;
- B2 is a guard change inside the release-day mechanism of ADR 0006 decision 4.

## Risks

| # | Risk | Mitigation |
|---|---|---|
| R-1 | A creation path behaves differently on WPML 5.4.0 (A-2) | Pilots P and J; per-batch check; Trash + delete; dump per language |
| R-2 | A post is left un-detached (path P), or path J leaves the rows empty | `dup_of` and `rows (target/EN)` in every check; the loader refuses a duplicate (`:201-202`); the path-J fallback to P |
| R-3 | Production content changes after the rehearsal dump, or the dump is taken before Part A / §B1 | Order of operations; RH-1 pre-dump check (18 posts + media); freeze RH-1 → C-14; the C-1.3 `modified` ≤ dump-time check; re-run RH on any change |
| R-4 | Production EN counts differ from A-3 | A0 now; rev 0.3; the rehearsal shows it anyway |
| R-5 | Visible mixed EN state on the old frontend during C-3 … C-13 (≈ 3.5 h): new content in the old layout | Low-traffic hour; preconditions before C-3; C-3a look + 5 h limit; "broken" = stop → §C-R0 |
| R-6 | Stale first requests after a build | Second pass ≥ 60 s (F-15) |
| R-7 | Server disk quota for the dumps | A few MB each (5a: 3.5 MB); V-11 cleanup |
| R-8 | An admin save changes a slug (F-10) | Slug check after every C-5 save; stop condition |
| R-9 | Media uploaded under the wrong language or renamed | §B1 rules and check; `media ok` at C-4 / C-7 |
| R-10 | The WPML "moved / copy" prompt on the clone touches the production registration | RH-2 step 4: always "copy"; never register or unregister; STOP if unclear |
| R-11 | Part A slips past Sun 11-22 | FR first; small batches; re-check the fallback trigger (closed: Part A done) |
| R-12 | B2 or the rehearsal compete with 5e (Mon 11-23 – Tue 11-24) for time | B2 ≈ 2 h; order agreed at P-1 |
| R-13 | ES privacy or labels not final at GNG-0 | G-8 decided (ES ships, rev 0.4); Plan B withdrawn. If ES is the only GNG-0 blocker → the ES-only contingency (§B4 GNG-0). After C-13 an ES-only fault → drop the locale (§C-R) |
| R-14 | The production privacy pages already state an effective and last-updated date of 3 December 2026 (F-14). On a fallback-date release (D-R11) the published policy would carry a date earlier than its own release | GNG-0 input; C-10 step 2 corrects the dates in all three pages before C-13; §C-R0 step 5; dates ready in P-3 |
| R-15 | `NEXT_PUBLIC_GA_ID` is already set in Production (F-13, rev 0.4): any Production build of a post-5f commit before C-13 (an unplanned promote or redeploy) ships the GA tag and banner with `ENABLED_LOCALES` absent (= EN only; rev 0.5) | **Fact:** on 2026-11-19 a Production build ran that Mauricio did not trigger, rebuilding the Phase 4 commit `55d4350`; its cause was never established (F-13). So: merging doesn't publish (WORKFLOW "Release process"); an explicit **no Production promote or redeploy before C-13** (Order of operations); C-0 records the live deployment ID, and **C-13 step 1 re-reads it immediately before the promote** |
| R-16 | **Host anti-bot challenge** (F-18): SiteGround's Anti-Bot AI answers a Vercel egress IP that is not whitelisted with HTTP 202 and an HTML challenge. Whitelisted: 44.204.142.102 (runtime), 54.152.242.90 (build); limit 5 per site; the addresses can change (ticket 5179514). A build then fails or lacks CMS data; after the release, runtime renders and revalidations fail | Every build log is checked for `invalid JSON (status: 202)` (P-7, C-12 / C-12F, C-13F, V-1); V-2 on the staged URL and on live. Before the promote: stop, and Mauricio asks SiteGround to add the address. After the promote: Instant Rollback if pages fail. Mitigation for later: **Option B, not implemented** |
| R-17 | Path F: the build that goes live is not the build checked, because promoting a Preview rebuilds it (F-17) | Path S is the default; on Path F the 15-minute budget from T0 and an immediate Instant Rollback; low-traffic hour. Exposure ≤ 15 min + ≈ 1 min of an unchecked public build |
| R-18 | Hobby Instant Rollback reaches only the immediately previous deployment (F-17). Any extra Production deployment that becomes Current between C-0 and an abort puts C-0 out of reach | The P-7 proof is never promoted and is deleted; C-13 step 1 re-reads the ID; after a locale drop the rollback target is the release deployment; out of reach → §C-R0 step 1 Hobby alternative (env restore, then Redeploy of C-0) |

## Estimate

| Work | Agent | Mauricio |
|---|---:|---:|
| This spec (rev 0.1 + 0.2) | 4.5-5.5 h (done) | 45-60 min review |
| A0 + rev 0.3 | 0.75-1 h | 20-30 min |
| Part A: 18 posts, 6 checks, 2 backups | 0.5 h (read the files) | 2.5-3.5 h |
| §B1 media | 0.25 h (read the check) | 30-40 min |
| §B2 guard + tests + proofs + gate | 2-3 h | 10 min (3 local dry-runs) |
| §B3 rehearsal | 2-3 h (Expected table, equality read-back, report) | 2-3 h |
| §B4 P-2 … P-6 | — | 1.5-2.5 h |
| Release day C-0 … C-14 | 1.5-2.5 h (G-2 read-back, V-checks) | 4.5-5.5 h (C-3 → C-13 ≈ 3.5 h, limit 5 h) |
| rev 0.5 (Vercel research, C-11 … C-13, P-7) | 1.5 h | 30 min review |
| P-7 staged-deployment proof | — | 40 min |
| Report | 1 h | 15 min |
| **Total** | **≈ 12.5-17 h** | **≈ 12.5-17 h** |

## Appendix A — `inventory.php` (read-only; paste once in the laptop terminal)
SELECTs and `get_*` calls only. It prints:
- every page / project post with language, trid, source language, `dup_of` and `modified`;
- the Copy repeater counts and `display_order`;
- the media fields the release-day saves touch;
- the 10 new files with each attachment's language.

```bash
cat > "$RB/inventory.php" <<'PHP'
<?php
// Release runbook inventory (docs/specs/release-runbook.md: A0, A4, B1, C-1, C-5). READ-ONLY: SELECTs and get_* only.
global $wpdb;
$t = $wpdb->prefix;
echo 'home_url ' . home_url() . ' · prefix ' . $t . ' · PHP ' . PHP_VERSION . ' · ' . gmdate( 'Y-m-d H:i:s' ) . " UTC\n";
$rows = $wpdb->get_results(
	"SELECT p.ID, p.post_type, p.post_name, p.post_status, p.post_modified_gmt, p.post_title,
	        t.language_code, t.trid, t.source_language_code
	   FROM {$t}posts p
	   LEFT JOIN {$t}icl_translations t ON t.element_id = p.ID AND t.element_type = CONCAT( 'post_', p.post_type )
	  WHERE p.post_type IN ( 'page', 'project' ) AND p.post_status NOT IN ( 'auto-draft', 'inherit' )
	  ORDER BY t.trid, FIELD( t.language_code, 'en', 'fr', 'es' ), p.ID",
	ARRAY_A
);
echo "== posts: ID type slug status lang trid src dup_of modified_gmt title\n";
foreach ( $rows as $r ) {
	$dup = (string) get_post_meta( (int) $r['ID'], '_icl_lang_duplicate_of', true );
	echo implode( "\t", array( $r['ID'], $r['post_type'], $r['post_name'], $r['post_status'], $r['language_code'] ?: '-', $r['trid'] ?: '-', $r['source_language_code'] ?: '-', 'dup_of=' . ( '' === $dup ? 'none' : $dup ), $r['post_modified_gmt'], $r['post_title'] ) ) . "\n";
}
echo "== repeater rows and display_order (published posts)\n";
$reps = array( 'services', 'packages_elements', 'sections', 'service', 'testimonials', 'project_data_challenges', 'project_data_solutions', 'project_data_results', 'images' );
foreach ( $rows as $r ) {
	if ( 'publish' !== $r['post_status'] ) {
		continue;
	}
	$c = array();
	foreach ( $reps as $m ) {
		$v = get_post_meta( (int) $r['ID'], $m, true );
		if ( '' !== $v && null !== $v && ! is_array( $v ) ) {
			$c[] = $m . '=' . (int) $v;
		}
	}
	if ( 'project' === $r['post_type'] ) {
		$o   = (string) get_post_meta( (int) $r['ID'], 'display_order', true );
		$c[] = 'display_order=' . ( '' === $o ? '(empty)' : $o );
	}
	echo $r['ID'] . ' ' . ( $r['language_code'] ?: '-' ) . ' ' . $r['post_type'] . '/' . $r['post_name'] . ': ' . ( $c ? implode( ' ', $c ) : '—' ) . "\n";
}
echo "== media fields touched on release day (EN home + services; attachment IDs)\n";
foreach ( $rows as $r ) {
	if ( 'en' !== $r['language_code'] || 'page' !== $r['post_type'] || ! in_array( $r['post_name'], array( 'home', 'services' ), true ) ) {
		continue;
	}
	$keys = array( 'image' );
	for ( $i = 0; $i < 7; $i++ ) {
		$keys[] = "services_{$i}_Image";
		$keys[] = "services_{$i}_icon";
		$keys[] = "service_{$i}_service_icon";
		$keys[] = "testimonials_{$i}_thumb";
	}
	$out = array();
	foreach ( $keys as $k ) {
		$v = get_post_meta( (int) $r['ID'], $k, true );
		if ( '' !== $v && null !== $v ) {
			$out[] = $k . '=' . ( is_array( $v ) ? 'array' : $v );
		}
	}
	echo $r['ID'] . ' ' . $r['post_name'] . ': ' . ( $out ? implode( ' ', $out ) : '—' ) . "\n";
}
echo '== _icl_lang_duplicate_of meta rows: ' . $wpdb->get_var( "SELECT COUNT(*) FROM {$t}postmeta WHERE meta_key = '_icl_lang_duplicate_of'" ) . "\n";
echo '== attachments: ' . $wpdb->get_var( "SELECT COUNT(*) FROM {$t}posts WHERE post_type = 'attachment'" ) . ' · max ID ' . $wpdb->get_var( "SELECT MAX(ID) FROM {$t}posts WHERE post_type = 'attachment'" ) . "\n";
foreach ( array( 'magneto-hero-phone-1.png', 'magneto-build-1.jpg', 'magneto-fix.jpg', 'magneto-care-1.jpg', 'ico-layout-template.svg', 'ico-wrench.svg', 'ico-shield-check.svg', 'ico-languages.svg', 'ico-calendar-check.svg', 'ico-chart-no-axes-column.svg' ) as $f ) {
	$hits = $wpdb->get_results( $wpdb->prepare( "SELECT pm.post_id, t.language_code FROM {$t}postmeta pm LEFT JOIN {$t}icl_translations t ON t.element_id = pm.post_id AND t.element_type = 'post_attachment' WHERE pm.meta_key = '_wp_attached_file' AND pm.meta_value LIKE %s ORDER BY pm.post_id", '%/' . $wpdb->esc_like( $f ) ), ARRAY_A );
	$list = array();
	foreach ( $hits as $h ) {
		$list[] = $h['post_id'] . ':' . ( $h['language_code'] ?: '-' );
	}
	echo "media {$f}: " . ( $list ? implode( ',', $list ) : 'MISSING' ) . "\n";
}
PHP
grep -nE "update_|delete_|add_(post_)?meta|wp_(insert|update|delete)_|->query\(|->(insert|update|delete|replace)\(" "$RB/inventory.php" || echo "read-only: OK"
```
Expected last line: `read-only: OK`. Any match: **STOP**, because the paste is damaged.
