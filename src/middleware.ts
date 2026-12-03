import { NextResponse, type NextRequest } from 'next/server';
import { getEnabledLocales } from '@/i18n/config';
import { resolveCarteRequest, resolveInternalPath } from '@/i18n/routing';

// EN stays unprefixed: /x is rewritten to the internal /en/x (no redirect, browser URL unchanged).
// /en/* itself is deliberately not exposed: it becomes /en/en/* and 404s, as before (ADR 0003, D4).
export function middleware(req: NextRequest) {
  // Bare /carte only (business-card QR): Accept-Language → 307 to /fr|/es/carte. Depends on the request headers,
  // so it must not be cached; nothing is stored (no cookie). Spec docs/specs/carte-page.md §5.2.
  const carte = resolveCarteRequest({
    pathname: req.nextUrl.pathname,
    searchParams: req.nextUrl.searchParams,
    acceptLanguage: req.headers.get('accept-language'),
    enabled: getEnabledLocales(),
  });
  if (carte) {
    const res = NextResponse.redirect(new URL(carte.redirectTo, req.url), 307);
    res.headers.set('Cache-Control', 'private, no-store');
    return res;
  }

  const internal = resolveInternalPath(req.nextUrl.pathname, getEnabledLocales());
  if (internal === null) return NextResponse.next();
  return NextResponse.rewrite(new URL(internal + req.nextUrl.search, req.url));
}

export const config = {
  matcher: ['/((?!api|_next|assets|robots\\.txt|sitemap\\.xml|.*\\..*).*)'],
};
