# ADR 0010 — Dangel case-study slug rename

- Status: Accepted
- Date: 2026-12-03
- Decider: Mauricio (2026-12-03).
- Origin: Phase 5b backlog, Q9 ([spec](../specs/phase-5b-services-packages-seo.md), "Backlog (not 5b)").

## Context

Dangel Wellness's case study (EN post 270, plus its FR and ES translations) still uses the slug
`fashion-company-ecommerce`, inherited from an older, unrelated project. The URL doesn't describe the case.

Project pages are prerendered from the CMS slugs at build time (`generateStaticParams`), render unknown slugs on
request (`dynamicParams` default) and refresh at most every ~60 s (`fetchWPGraphQL` uses `revalidate: 60`). The
sitemap, the projects grid, the home page, the carte and the Final CTA take the slug from the CMS. Only
`CASE_STUDY_KEYS` (`src/utils/page-metadata.ts`, also read by the carte's work lines) names slugs in code.

## Decision

1. **New slug `dangel-wellness`** in all three languages. WPML slugs stay the same in every language.
2. **A 301 from each old URL** in `next.config.ts` `redirects()`:
   `/projects/…`, `/fr/projects/…` and `/es/projects/…` go to the same path with `dangel-wellness`. No `/en` rule:
   `/en/*` is already a 404 by design. Config redirects run before the middleware.
3. **`CASE_STUDY_KEYS` maps both slugs during the transition.** A deployment built before the WP change keeps
   carte and project data with the old slug in its cache for ~60 s after promotion; without the old key the carte's
   Dangel line and the case metadata would briefly drop out. A later tidy-up removes the old key.

## Release order

**WP production first, then promote** a Path S staged deployment (`docs/specs/release-runbook.md`). A config redirect
that goes live before WP has the new slug sends the old URL to a 404. Exposure is the minute or two between the
WP change and Promote: the old URL may 404 on the live site once its cached page refreshes; the new URL already
works; the case page shows the generic title and the carte has no Dangel line.

## 301 vs 308

`permanent: true` in Next sends 308. This uses `statusCode: 301`: the conventional SEO signal for a moved page and
what the backlog asked for. Search engines treat 308 the same; for GET requests the two behave identically.

## Rejected

A redirect inside `projects/[slug]/page.tsx`, used only when the CMS no longer has the old slug. It has no exposure
window and doesn't depend on the order, but it puts more logic in the page, returns 308, and its ISR caching of the
redirect can't be proved locally without changing WordPress.

## Rollback

Restore `fashion-company-ecommerce` on the three WP posts. If the new frontend is live, roll it back too (Vercel
Instant Rollback), or the old URL redirects to a 404.
