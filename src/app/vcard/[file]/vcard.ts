import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionary';
import { CARTE_CONTACT } from '@/app/[locale]/carte/contact';

const CRLF = '\r\n';
const MAX_OCTETS = 75;
const encoder = new TextEncoder();

/** O-6: 'inline' ships first; switch to 'attachment' only if the real-device test (AC-V3) requires it. */
export const VCARD_DISPOSITION: 'inline' | 'attachment' = 'inline';
export const VCARD_DOWNLOAD_NAME = 'Mauricio-Bayuelo.vcf';

/** RFC 2426 TEXT escaping: backslash, comma, semicolon, line breaks. */
export function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/** Folds at 75 octets of UTF-8, never inside a character; each continuation line starts with one space. */
export function foldLine(line: string): string {
  const parts: string[] = [];
  let current = '';
  let octets = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    if (octets + size > MAX_OCTETS) {
      parts.push(current);
      current = ' ';
      octets = 1;
    }
    current += ch;
    octets += size;
  }
  parts.push(current);
  return parts.join(CRLF);
}

/** vCard 3.0 for the carte page (spec §5.11): TITLE and NOTE in `locale`, photo embedded as base64 JPEG. */
export function buildVCard(locale: Locale, photoBase64: string): string {
  const t = getDictionary(locale).carte.vcard;
  const c = CARTE_CONTACT;
  return (
    [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${escapeText(c.familyName)};${escapeText(c.givenName)};;;`,
      `FN:${escapeText(c.name)}`,
      `ORG:${escapeText(c.org)}`,
      `TITLE:${escapeText(t.title)}`,
      `EMAIL;TYPE=INTERNET,WORK:${c.email}`,
      `TEL;TYPE=CELL:${c.phoneE164}`, // copy v1.3: a mobile number (spec §5.11 said TYPE=WORK,VOICE)
      `URL:${c.siteUrl}`,
      `NOTE:${escapeText(t.note)}`,
      `PHOTO;ENCODING=b;TYPE=JPEG:${photoBase64}`,
      'END:VCARD',
    ]
      .map(foldLine)
      .join(CRLF) + CRLF
  );
}
