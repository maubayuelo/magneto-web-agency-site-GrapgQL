import { gtagEvent } from '@/utils/analytics';
import type { Locale } from '@/i18n/config';

// Consent-gated by gtagEvent: a no-op until GA loads after "Accept analytics" (ADR 0007). No PII in params:
// never the email or the website (carte spec §5.12).
export const CARTE_EVENTS = { vcardTap: 'carte_vcard_tap', requestSent: 'carte_request_sent' } as const;
export type VcardPlacement = 'hero' | 'closing';

export const trackVcardTap = (locale: Locale, placement: VcardPlacement) =>
  gtagEvent(CARTE_EVENTS.vcardTap, { locale, placement });

/** `newsletter` is not sent while the checkbox is hidden (until phase 5e). */
export const trackRequestSent = (locale: Locale, hasSite: boolean) =>
  gtagEvent(CARTE_EVENTS.requestSent, { locale, has_site: hasSite });
