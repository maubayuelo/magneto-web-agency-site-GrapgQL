/// <reference types="vitest" />
import { validateCarteRequest } from './carte-request';

describe('validateCarteRequest', () => {
  it('empty input → both fields, in form order', () => {
    expect(validateCarteRequest({})).toEqual({ ok: false, fields: ['website', 'email'] });
    expect(validateCarteRequest(null)).toEqual({ ok: false, fields: ['website', 'email'] });
  });

  it('valid request: trimmed values, defaults', () => {
    expect(validateCarteRequest({ website: '  example.com ', email: ' you@example.com ', locale: 'fr' })).toEqual({
      ok: true,
      value: { website: 'example.com', noSite: false, email: 'you@example.com', newsletter: false, locale: 'fr' },
    });
  });

  it('no site yet: website optional and cleared', () => {
    expect(validateCarteRequest({ website: 'ignored', noSite: true, email: 'a@b.co', locale: 'es' })).toEqual({
      ok: true,
      value: { website: '', noSite: true, email: 'a@b.co', newsletter: false, locale: 'es' },
    });
    expect(validateCarteRequest({ noSite: true, email: '' })).toEqual({ ok: false, fields: ['email'] });
  });

  it.each([
    ['example.com', true],
    ['https://x.ca/a?b=1', true],
    ['my site.com', false],
    ['x'.repeat(2048), true],
    ['x'.repeat(2049), false],
    ['   ', false],
  ])('website %#: %s → valid %s', (website, valid) => {
    const r = validateCarteRequest({ website, email: 'a@b.co' });
    expect(r.ok).toBe(valid);
  });

  it.each([
    ['you@example.com', true],
    ['you@example', false],
    ['you example.com', false],
    ['', false],
    [`${'a'.repeat(249)}@b.co`, true], // 254 characters: the limit
    [`${'a'.repeat(250)}@b.co`, false], // 255 characters
  ])('email %#: valid %s', (email, valid) => {
    const r = validateCarteRequest({ website: 'x.com', email });
    expect(r.ok).toBe(valid);
    if (!valid) expect(r).toEqual({ ok: false, fields: ['email'] });
  });

  it('strict booleans: only true counts', () => {
    const r = validateCarteRequest({ website: '', noSite: 'true', newsletter: 1, email: 'a@b.co' });
    expect(r).toEqual({ ok: false, fields: ['website'] });
    const ok = validateCarteRequest({ website: 'x.com', newsletter: 'yes', email: 'a@b.co' });
    expect(ok.ok && ok.value.newsletter).toBe(false);
    const yes = validateCarteRequest({ website: 'x.com', newsletter: true, email: 'a@b.co' });
    expect(yes.ok && yes.value.newsletter).toBe(true);
  });

  it('unknown locale → en', () => {
    const r = validateCarteRequest({ website: 'x.com', email: 'a@b.co', locale: 'de' });
    expect(r.ok && r.value.locale).toBe('en');
  });
});
