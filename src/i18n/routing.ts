// Routing decision for src/middleware.ts. Pure.
import { DEFAULT_LOCALE, LOCALES, type Locale } from './config';
import { localizePath, splitLocalePath } from './paths';

/**
 * Internal path the request must render.
 *  - first segment is an ENABLED non-default locale (fr/es) → null (pass through, path already matches app/[locale])
 *  - anything else → '/en' + pathname  ('/' → '/en')
 * So /en/x → /en/en/x and a disabled /fr/x → /en/fr/x: both hit the catch-all → 404, as today (D4).
 */
export function resolveInternalPath(pathname: string, enabled: Locale[]): string | null {
  const { locale } = splitLocalePath(pathname);
  if (locale !== DEFAULT_LOCALE && enabled.includes(locale)) return null;
  return pathname === '/' ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`;
}

// ---------------------------------------------------------------------------
// /carte (business-card QR page) — spec docs/specs/carte-page.md §5.2.
// Language detection runs ONLY on the bare external path /carte. No cookie, nothing stored.

export const CARTE_PATH = '/carte';
/** Query key set by the carte language switcher; its presence (any value) skips detection. */
export const CARTE_CHOICE_PARAM = 'lang';

/** `path` is locale-less (splitLocalePath(p).path), so '/carte', '/en/carte', '/fr/carte' all match. */
export function isCartePath(path: string): boolean {
  return path === CARTE_PATH;
}

/**
 * Accept-Language → locale. Entries are sorted by q (stable, q=0 and malformed q dropped); the first whose primary
 * subtag is a known AND enabled locale wins. Otherwise (none, '*', missing header) → DEFAULT_LOCALE.
 *   'fr-CA,fr;q=0.9,en;q=0.8' → fr · 'en-US,fr;q=0.8' → en · 'de-DE,es;q=0.5' → es · 'de-DE' → en
 */
export function pickCarteLocale(acceptLanguage: string | null | undefined, enabled: Locale[]): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;

  const entries: { primary: string; q: number; index: number }[] = [];
  acceptLanguage.split(',').forEach((raw, index) => {
    const [tag, ...params] = raw.trim().split(';');
    const primary = tag.trim().split('-')[0].toLowerCase();
    if (!primary) return;
    let q = 1;
    for (const param of params) {
      const [key, value] = param.trim().split('=');
      if (key.trim().toLowerCase() === 'q') q = Number(value);
    }
    if (!Number.isFinite(q) || q <= 0 || q > 1) return;
    entries.push({ primary, q, index });
  });

  entries.sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { primary } of entries) {
    if ((LOCALES as readonly string[]).includes(primary) && enabled.includes(primary as Locale)) {
      return primary as Locale;
    }
  }
  return DEFAULT_LOCALE;
}

export type CarteRequestInput = {
  /** External pathname, before the EN rewrite (req.nextUrl.pathname). */
  pathname: string;
  searchParams: URLSearchParams;
  acceptLanguage: string | null | undefined;
  enabled: Locale[];
};

/**
 * null → existing behaviour, untouched. { redirectTo } → the middleware answers 307 (no-store).
 * Only bare /carte without a `lang` key is ever redirected, and only to an enabled fr/es; the query string is kept.
 */
export function resolveCarteRequest({
  pathname,
  searchParams,
  acceptLanguage,
  enabled,
}: CarteRequestInput): { redirectTo: string } | null {
  if (pathname !== CARTE_PATH) return null;
  if (searchParams.has(CARTE_CHOICE_PARAM)) return null;

  const locale = pickCarteLocale(acceptLanguage, enabled);
  if (locale === DEFAULT_LOCALE) return null;

  const query = searchParams.toString();
  return { redirectTo: localizePath(CARTE_PATH, locale) + (query ? `?${query}` : '') };
}
