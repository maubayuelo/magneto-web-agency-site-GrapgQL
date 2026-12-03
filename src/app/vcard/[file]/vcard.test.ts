/// <reference types="vitest" />
import { promises as fs } from 'node:fs';
import { getDictionary } from '@/i18n/dictionary';
import { LOCALES } from '@/i18n/config';
import { buildVCard, escapeText, foldLine, VCARD_DISPOSITION } from './vcard';
import { GET, generateStaticParams } from './route';

const octets = (s: string) => new TextEncoder().encode(s).length;
const unfold = (text: string) => text.replace(/\r\n /g, '');
// About the size of the real photo (8 678 bytes → ~11.6 KB of base64).
const PHOTO = Buffer.from(Array.from({ length: 8678 }, (_, i) => (i * 37) % 256)).toString('base64');

describe('escapeText', () => {
  it('escapes backslash, comma, semicolon and line breaks', () => {
    expect(escapeText('a\\b,c;d\ne\r\nf')).toBe('a\\\\b\\,c\\;d\\ne\\nf');
    expect(escapeText('Fondateur')).toBe('Fondateur');
  });
});

describe('foldLine', () => {
  it('leaves a short line unchanged', () => {
    expect(foldLine('FN:Mauricio Bayuelo')).toBe('FN:Mauricio Bayuelo');
  });

  it('folds long ASCII at 75 octets; continuations start with one space; unfolding restores it', () => {
    const line = `NOTE:${'x'.repeat(200)}`;
    const folded = foldLine(line);
    const physical = folded.split('\r\n');
    expect(physical.length).toBeGreaterThan(1);
    physical.forEach((p, i) => {
      expect(octets(p)).toBeLessThanOrEqual(75);
      if (i > 0) expect(p.startsWith(' ')).toBe(true);
    });
    expect(physical[0]).toHaveLength(75);
    expect(unfold(folded)).toBe(line);
  });

  it.each([
    ['2-byte é', 'é'],
    ['3-byte ↓', '↓'],
    ['4-byte emoji', '😀'],
  ])('never splits a %s character', (_label, ch) => {
    const line = `NOTE:${ch.repeat(60)}`;
    const folded = foldLine(line);
    folded.split('\r\n').forEach((p) => {
      expect(octets(p)).toBeLessThanOrEqual(75);
      expect(p).not.toContain('�');
      // Each physical line is whole characters: re-encoding round-trips.
      expect(new TextDecoder().decode(new TextEncoder().encode(p))).toBe(p);
    });
    expect(unfold(folded)).toBe(line);
  });
});

describe('buildVCard', () => {
  it.each(LOCALES)('%s: vCard 3.0, CRLF only, ≤ 75 octets per line, fields and photo', (locale) => {
    const t = getDictionary(locale).carte.vcard;
    const card = buildVCard(locale, PHOTO);

    expect(card.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n')).toBe(true);
    expect(card.endsWith('END:VCARD\r\n')).toBe(true);
    expect(card.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    card.split('\r\n').forEach((line) => expect(octets(line)).toBeLessThanOrEqual(75));

    const lines = unfold(card).split('\r\n');
    expect(lines).toContain('N:Bayuelo;Mauricio;;;');
    expect(lines).toContain('FN:Mauricio Bayuelo');
    expect(lines).toContain('ORG:Magneto');
    expect(lines).toContain(`TITLE:${escapeText(t.title)}`);
    expect(lines).toContain(`NOTE:${escapeText(t.note)}`);
    expect(lines).toContain('EMAIL;TYPE=INTERNET,WORK:contact@magnetomarketing.co');
    expect(lines).toContain('TEL;TYPE=CELL:+15144154887');
    expect(lines).toContain('URL:https://www.magnetomarketing.co');
    expect(lines).toContain(`PHOTO;ENCODING=b;TYPE=JPEG:${PHOTO}`);
  });

  it('escapes TEXT values from the dictionary', () => {
    const card = unfold(buildVCard('en', PHOTO));
    // The notes contain no special characters today; escaping is exercised by escapeText above. Here: no raw ; in TITLE/NOTE.
    const note = card.split('\r\n').find((l) => l.startsWith('NOTE:'))!;
    expect(note.slice(5)).not.toMatch(/(?<!\\)[;,]/);
  });
});

describe('vCard route', () => {
  beforeEach(() => vi.stubEnv('ENABLED_LOCALES', 'en,fr,es'));
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  const get = (file: string) => GET(new Request(`http://localhost/vcard/${file}`), { params: Promise.resolve({ file }) });

  it('prerenders one file per enabled locale', () => {
    expect(generateStaticParams()).toEqual([
      { file: 'mauricio-bayuelo-en.vcf' },
      { file: 'mauricio-bayuelo-fr.vcf' },
      { file: 'mauricio-bayuelo-es.vcf' },
    ]);
    vi.stubEnv('ENABLED_LOCALES', 'en');
    expect(generateStaticParams()).toEqual([{ file: 'mauricio-bayuelo-en.vcf' }]);
  });

  it('serves the vCard inline with the real photo', async () => {
    const res = await get('mauricio-bayuelo-fr.vcf');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/vcard; charset=utf-8');
    expect(VCARD_DISPOSITION).toBe('inline');
    expect(res.headers.get('content-disposition')).toBe('inline; filename="Mauricio-Bayuelo.vcf"');
    expect(res.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
    const body = await res.text();
    expect(unfold(body)).toContain(`TITLE:${getDictionary('fr').carte.vcard.title}`);
    const photo = unfold(body).split('\r\n').find((l) => l.startsWith('PHOTO;'))!.split(':')[1];
    expect(Buffer.from(photo, 'base64').length).toBe(8678);
  });

  it('unknown file and disabled locale → 404', async () => {
    expect((await get('nope.vcf')).status).toBe(404);
    vi.stubEnv('ENABLED_LOCALES', 'en,fr');
    expect((await get('mauricio-bayuelo-es.vcf')).status).toBe(404);
  });

  it('missing photo → throws a clear error (fails the build)', async () => {
    const read = vi.spyOn(fs, 'readFile').mockRejectedValueOnce(Object.assign(new Error('ENOENT'), { code: 'ENOENT' }));
    await expect(get('mauricio-bayuelo-en.vcf')).rejects.toThrow(/vCard photo missing or unreadable: .*mauricio-bayuelo-vcard\.jpg/);
    expect(read).toHaveBeenCalledWith(expect.stringMatching(/public\/assets\/images\/mauricio-bayuelo-vcard\.jpg$/));
  });
});
