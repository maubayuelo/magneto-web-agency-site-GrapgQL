# Spec — Temporary redirect `/carte` → home (business-card QR)

- **Status:** Approved by Mauricio, 2026-12-02 · ready for Dev
- **Owner:** Dev implements the PR · Mauricio merges and deploys (Path S)
- **Deadline:** in production and verified by **Mon 2026-12-08**. The first event that uses the cards is **Tue 2026-12-09, 18:30**.
- **Lifetime:** temporary. The PR that ships the real `/carte` page removes this rule (target: before Wed 2027-01-13).
- **Estimate:** Dev ~20–30 min · Mauricio ~45 min (review, merge, Path S, production checks)

## 1. Why

The printed business cards have a QR code that encodes exactly `https://www.magnetomarketing.co/carte`, with no UTM parameters. That route does not exist in the frontend, so it falls into `[locale]/[...rest]` → `notFound()` and returns a **404**. The cards cannot be reprinted. Until the real page ships, `/carte` must land somewhere useful and be measurable.

## 2. Change (the only one)

Add one redirect rule in `next.config` (`.ts` or `.mjs`, whichever the repo uses). If a `redirects()` function already exists, **append** the rule to the array it returns. Do not replace or reorder the existing rules.

Repo note: `next.config.ts` has no `redirects()` yet, so this change adds a new `redirects()` with this single rule.

```ts
async redirects() {
  return [
    // ...existing rules, unchanged
    {
      // TEMPORARY — business-card QR. Remove when the real /carte page ships.
      // Spec: docs/specs/carte-temp-redirect.md
      source: '/carte',
      destination: '/?utm_source=business-card&utm_medium=qr&utm_campaign=carte',
      permanent: false, // 307: must NOT be cached by browsers (see §3)
    },
  ];
},
```

Why this approach:
- In Next.js, `redirects()` from `next.config` runs **before** middleware. The request never reaches `src/middleware.ts` or the `[...rest]` catch-all, so neither is touched.
- `utm_campaign=carte` is a recommendation, not one of the original requirements (the handoff listed only source and medium). Without a campaign value, GA4 groups the visits under `(not set)`.

## 3. Hard requirements

1. **`permanent: false` is mandatory.** A 308 (`permanent: true`) would be cached by every phone that scans a card in December, and those phones would never see the real page in January.
2. **Do not edit** `src/middleware.ts`, `src/i18n/routing.ts`, the `[locale]/[...rest]` route, the sitemap or any WordPress data.
3. **No new dependencies.**
4. Do not add `/fr/carte` or `/es/carte` rules. Nobody has those URLs; they belong to the real page's spec.

## 4. Things to check and report (no code change)

Report each finding in the PR description. Do not fix anything in this PR.

- **Locale after the redirect.** After `/carte` → `/`, does the middleware send a phone with French or Spanish as its language to `/fr` or `/es`? Read how src/middleware.ts and src/i18n/routing.ts handle Accept-Language (custom code, no library option), then confirm with the curl tests: with the app running under `next start -p 3100`, test with `curl -I -H "Accept-Language: fr-CA,fr;q=0.9" http://localhost:3100/carte` and follow the redirects (`-L`). Report what you find. If every visitor lands on the English home, that is acceptable for December: it is a finding, not a blocker.
- **Sitemap.** WordPress page 533 (`carte`) is published. Check whether `/carte` appears in the generated `sitemap.xml`. If it does, report it. Removing it is a separate task.
- **UTM survives the locale redirect.** If the middleware redirects `/?utm_…` to `/fr?utm_…`, the query string must be kept. Report what you observe.

## 5. Dev verification (local, before opening the PR)

- [ ] `lint` passes
- [ ] `typecheck` passes
- [ ] `build` passes. Search the build log for `invalid JSON (status: 202)` (SiteGround anti-bot) and report if it appears.
- [ ] `next start -p 3100`, then `curl -I http://localhost:3100/carte` → **`307`** with header `location: /?utm_source=business-card&utm_medium=qr&utm_campaign=carte`
- [ ] `curl -I http://localhost:3100/carte/` → ends at the same destination (trailing slash)
- [ ] A random 404 route such as `http://localhost:3100/does-not-exist` still returns 404 (catch-all untouched)
- [x] The existing redirects still work — **N/A** (no redirects existed before this change)

PR: branch `chore/carte-temp-redirect`, a single commit, and a description that includes the §4 findings.

## 6. Production (Mauricio)

1. Merge the PR, then deploy with **Path S**: production deployment on standby → verify → promote without a rebuild. Check the build log for `invalid JSON (status: 202)`.
2. `curl -I https://www.magnetomarketing.co/carte` → `307` to the home page with the UTM parameters.
3. **Scan a real printed card** with an iPhone and with an Android phone. Both must land on the home page with no error. Note which language each one shows.
4. GA4 → Realtime: accept the cookies on one of the phones and check that a visit with source `business-card` appears. Visitors who reject the cookies will not appear; that is expected (see the handoff, §6).
5. Write down the result in the Notion Session Update for this task.

**Rollback:** Vercel → Deployments → Instant Rollback to the previous production deployment. This takes about a minute and needs no rebuild.

## 7. Removal

The PR that ships the real `/carte` page deletes this rule in the same commit that adds the route. Add the following check to that spec: `curl -I https://www.magnetomarketing.co/carte` → `200`, not `307`.

## 8. Out of scope

The real `/carte` page, the vCard, the form, the cookieless counter, GA changes, noindex, sitemap fixes and any WordPress changes. All of these go in the real `/carte` spec.
