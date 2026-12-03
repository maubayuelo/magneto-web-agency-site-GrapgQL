// Carte "3 ideas" request (carte spec §5.10): one validator shared by CarteRequestForm (before fetch) and
// /api/carte-request (authoritative). Field codes are returned in form order.
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/i18n/config';
import { EMAIL_RE } from './inquiry';

export type CarteField = 'website' | 'email';
/** Form order: the first invalid field gets focus. */
export const CARTE_FIELDS: readonly CarteField[] = ['website', 'email'];
/** Input `maxLength` values: the same limits as the validator. */
export const CARTE_LIMITS = { website: 2048, email: 254 } as const;
/** Honeypot field name: not one browser autofill recognizes (spec §5.10 said `company`). */
export const CARTE_HONEYPOT = 'carte_hp';

export interface CarteRequest {
  website: string;
  noSite: boolean;
  email: string;
  newsletter: boolean;
  locale: Locale;
}

export type CarteRequestResult = { ok: true; value: CarteRequest } | { ok: false; fields: CarteField[] };

const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

export function validateCarteRequest(input: unknown): CarteRequestResult {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  // Strict booleans: only `true` counts.
  const noSite = raw.noSite === true;
  const newsletter = raw.newsletter === true;
  const website = noSite ? '' : str(raw.website);
  const email = str(raw.email);

  const fields: CarteField[] = [];
  if (!noSite && (website.length < 1 || website.length > CARTE_LIMITS.website || /\s/.test(website))) {
    fields.push('website');
  }
  if (email.length > CARTE_LIMITS.email || !EMAIL_RE.test(email)) fields.push('email');
  if (fields.length > 0) return { ok: false, fields };

  return {
    ok: true,
    value: { website, noSite, email, newsletter, locale: isLocale(raw.locale) ? raw.locale : DEFAULT_LOCALE },
  };
}
