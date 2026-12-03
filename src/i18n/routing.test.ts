/// <reference types="vitest" />
import {
  CARTE_CHOICE_PARAM,
  CARTE_PATH,
  isCartePath,
  pickCarteLocale,
  resolveCarteRequest,
  resolveInternalPath,
} from './routing';
import type { Locale } from './config';

const ALL: Locale[] = ['en', 'fr', 'es'];

describe('carte constants', () => {
  it('path and choice param are fixed by the spec', () => {
    expect(CARTE_PATH).toBe('/carte');
    expect(CARTE_CHOICE_PARAM).toBe('lang');
  });
});

describe('isCartePath', () => {
  it.each([
    ['/carte', true],
    ['/carte/', false],
    ['/cartes', false],
    ['/carte/x', false],
    ['/', false],
    ['/fr/carte', false], // callers pass splitLocalePath(p).path, never the prefixed path
  ])('%s → %s', (path, expected) => {
    expect(isCartePath(path)).toBe(expected);
  });
});

describe('pickCarteLocale', () => {
  describe('spec §5.2 examples (all locales enabled)', () => {
    it.each([
      ['fr-CA,fr;q=0.9,en;q=0.8', 'fr'],
      ['en-US,fr;q=0.8', 'en'],
      ['es-MX', 'es'],
      ['de-DE,es;q=0.5', 'es'],
      ['de-DE', 'en'],
    ])('%s → %s', (header, expected) => {
      expect(pickCarteLocale(header, ALL)).toBe(expected);
    });

    it.each([[undefined], [null], ['']])('missing header (%s) → en', (header) => {
      expect(pickCarteLocale(header, ALL)).toBe('en');
    });
  });

  it('sorts by q, not by position', () => {
    expect(pickCarteLocale('en;q=0.3,es;q=0.9,fr;q=0.5', ALL)).toBe('es');
  });

  it('keeps header order for equal q (stable)', () => {
    expect(pickCarteLocale('es,fr', ALL)).toBe('es');
    expect(pickCarteLocale('fr;q=0.7,es;q=0.7', ALL)).toBe('fr');
  });

  it('drops q=0 entries', () => {
    expect(pickCarteLocale('fr;q=0,es;q=0.2', ALL)).toBe('es');
    expect(pickCarteLocale('fr;q=0', ALL)).toBe('en');
  });

  it('drops malformed or out-of-range q', () => {
    expect(pickCarteLocale('fr;q=abc,es;q=0.1', ALL)).toBe('es');
    expect(pickCarteLocale('fr;q=2,es;q=0.1', ALL)).toBe('es');
  });

  it('matches the primary subtag case-insensitively and tolerates whitespace', () => {
    expect(pickCarteLocale('  FR-ca ; q=0.9 , en ; q=0.1', ALL)).toBe('fr');
  });

  it('ignores the wildcard and unknown languages', () => {
    expect(pickCarteLocale('*', ALL)).toBe('en');
    expect(pickCarteLocale('pt-BR,*;q=0.5', ALL)).toBe('en');
  });

  it('skips a locale that is not enabled and falls through to the next one', () => {
    expect(pickCarteLocale('fr-CA,es;q=0.5', ['en', 'es'])).toBe('es');
    expect(pickCarteLocale('fr-CA', ['en'])).toBe('en');
  });
});

describe('resolveCarteRequest', () => {
  const req = (pathname: string, query: string, acceptLanguage: string | null, enabled: Locale[] = ALL) =>
    resolveCarteRequest({ pathname, searchParams: new URLSearchParams(query), acceptLanguage, enabled });

  describe('rule 1 — bare /carte without lang: detection', () => {
    it('fr → /fr/carte', () => {
      expect(req('/carte', '', 'fr-CA,fr;q=0.9,en;q=0.8')).toEqual({ redirectTo: '/fr/carte' });
    });

    it('es → /es/carte', () => {
      expect(req('/carte', '', 'es-MX,es;q=0.9')).toEqual({ redirectTo: '/es/carte' });
      expect(req('/carte', '', 'de-DE,es;q=0.5')).toEqual({ redirectTo: '/es/carte' });
    });

    it.each([['en-US,fr;q=0.8'], ['de-DE'], [null]])('en (%s) → null (normal rewrite)', (header) => {
      expect(req('/carte', '', header)).toBeNull();
    });

    it('keeps the original query string (AC-R4)', () => {
      expect(req('/carte', 'utm_source=x&utm_medium=y', 'fr')).toEqual({
        redirectTo: '/fr/carte?utm_source=x&utm_medium=y',
      });
    });

    it('never redirects to a disabled locale', () => {
      expect(req('/carte', '', 'fr-CA', ['en'])).toBeNull();
      expect(req('/carte', '', 'fr-CA,es;q=0.5', ['en', 'es'])).toEqual({ redirectTo: '/es/carte' });
    });
  });

  describe('rule 2 — bare /carte with a lang key (any value): no detection', () => {
    it.each([['lang=en'], ['lang='], ['lang'], ['lang=fr'], ['utm_source=x&lang=en']])('?%s with fr → null', (query) => {
      expect(req('/carte', query, 'fr-CA,fr;q=0.9')).toBeNull();
    });
  });

  describe('rule 3 — /fr/carte and /es/carte are never redirected', () => {
    it.each([
      ['/fr/carte', ''],
      ['/es/carte', ''],
      ['/fr/carte', 'lang=fr'],
      ['/es/carte', 'lang=es'],
    ])('%s?%s → null', (pathname, query) => {
      expect(req(pathname, query, 'en')).toBeNull();
      expect(req(pathname, query, 'es-MX')).toBeNull();
    });
  });

  describe('rule 4 — every other path → null (rest of the site unchanged)', () => {
    it.each([['/'], ['/services'], ['/contact'], ['/projects/trepied-trepied-ca'], ['/fr/services'], ['/en/carte'], ['/carte/'], ['/carte/x'], ['/cartes']])(
      '%s with fr → null',
      (pathname) => {
        expect(req(pathname, 'utm_source=x', 'fr-CA,fr;q=0.9')).toBeNull();
      },
    );
  });
});

describe('resolveInternalPath', () => {
  describe("with ['en']", () => {
    it.each([
      ['/', '/en'],
      ['/services', '/en/services'],
      ['/fr/services', '/en/fr/services'],
      ['/en/services', '/en/en/services'],
    ])('%s → %s', (pathname, expected) => {
      expect(resolveInternalPath(pathname, ['en'])).toBe(expected);
    });
  });

  describe("with ['en','fr','es']", () => {
    it.each([
      ['/fr', null],
      ['/es/contact', null],
      ['/services', '/en/services'],
      ['/french', '/en/french'],
      ['/en', '/en/en'],
    ])('%s → %s', (pathname, expected) => {
      expect(resolveInternalPath(pathname, ['en', 'fr', 'es'])).toBe(expected);
    });
  });

  it("with ['en','fr'], /es/services stays EN-internal (404 via the catch-all)", () => {
    expect(resolveInternalPath('/fr/services', ['en', 'fr'])).toBeNull();
    expect(resolveInternalPath('/es/services', ['en', 'fr'])).toBe('/en/es/services');
  });
});
