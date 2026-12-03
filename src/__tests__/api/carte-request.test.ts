import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import type { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';
import handler, { requestRows } from '../../pages/api/carte-request';

const sendMail = vi.fn();
vi.mock('nodemailer', () => {
  const createTransport = vi.fn(() => ({ sendMail }));
  return { default: { createTransport }, createTransport };
});

// Placeholder env values only.
const SECRETS = {
  SMTP_HOST: 'smtp.test.invalid',
  SMTP_USER: 'user-placeholder',
  SMTP_PASS: 'pass-placeholder',
  SMTP_PORT: '587',
  CONTACT_RECIPIENT: 'inbox@recipient.test',
  EMAIL_FROM: 'from@sender.test',
};
const VISITOR = 'visitor@example.com';
const VALID = { website: 'visitor-site.ca', noSite: false, email: VISITOR, newsletter: false, locale: 'fr', carte_hp: '', elapsedMs: 4200 };

function call(method: string, body?: unknown) {
  const res = { statusCode: 0, body: undefined as unknown, headers: {} as Record<string, string> };
  const api = {
    setHeader: (k: string, v: string) => { res.headers[k] = v; return api; },
    status: (code: number) => { res.statusCode = code; return api; },
    json: (b: unknown) => { res.body = b; return api; },
  };
  return handler({ method, body } as NextApiRequest, api as unknown as NextApiResponse).then(() => res);
}

describe('/api/carte-request', () => {
  const OLD_ENV = { ...process.env };
  let warn: ReturnType<typeof vi.spyOn>;
  let error: ReturnType<typeof vi.spyOn>;
  const logged = () => JSON.stringify([...warn.mock.calls, ...error.mock.calls]);

  beforeEach(() => {
    process.env = { ...OLD_ENV, ...SECRETS };
    delete process.env.DISABLE_SMTP;
    sendMail.mockReset().mockResolvedValue({ messageId: 'x' });
    vi.mocked(nodemailer.createTransport).mockClear();
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    error = vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    process.env = { ...OLD_ENV };
    vi.restoreAllMocks();
  });

  it.each(['GET', 'PUT', 'DELETE'])('%s → 405 with Allow: POST', async (method) => {
    const res = await call(method);
    expect(res.statusCode).toBe(405);
    expect(res.headers.Allow).toBe('POST');
    expect(res.body).toEqual({ success: false, code: 'method' });
  });

  it('honeypot filled → silent 200, nothing sent, no PII logged', async () => {
    const res = await call('POST', { ...VALID, carte_hp: 'Acme Inc' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ success: true });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
    expect(logged()).toContain('honeypot');
    expect(logged()).not.toContain(VISITOR);
  });

  it('the old honeypot name is not a honeypot: company is ignored', async () => {
    const res = await call('POST', { ...VALID, company: 'Acme Inc' });
    expect(res.body).toEqual({ success: true });
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['999', 999],
    ['missing', undefined],
    ['a string', '5000'],
    ['NaN', Number.NaN],
    ['negative', -1],
  ])('elapsedMs %s → silent 200, nothing sent', async (_label, elapsedMs) => {
    const res = await call('POST', { ...VALID, elapsedMs });
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ success: true });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
    expect(logged()).toContain('timing');
    expect(logged()).not.toContain(VISITOR);
  });

  it('elapsedMs 1000 (the threshold) is accepted', async () => {
    const res = await call('POST', { ...VALID, elapsedMs: 1000 });
    expect(res.body).toEqual({ success: true });
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it('invalid → 400 with fields in form order, nothing sent', async () => {
    const res = await call('POST', { ...VALID, website: 'has space', email: 'nope' });
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ success: false, code: 'validation', fields: ['website', 'email'] });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('DISABLE_SMTP=1 → delivered:false, no transport created', async () => {
    process.env.DISABLE_SMTP = '1';
    const res = await call('POST', VALID);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ success: true, delivered: false });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it('DISABLE_SMTP=true is not the dry-run (the code checks "1")', async () => {
    process.env.DISABLE_SMTP = 'true';
    await call('POST', VALID);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it('with a site: one email, recipient, replyTo, subject "3 ideas", body rows', async () => {
    const res = await call('POST', VALID);
    expect(res.body).toEqual({ success: true });
    expect(sendMail).toHaveBeenCalledTimes(1);
    const mail = sendMail.mock.calls[0][0];
    expect(mail.to).toBe('inbox@recipient.test');
    expect(mail.from).toBe('from@sender.test');
    expect(mail.replyTo).toBe(VISITOR);
    expect(mail.subject).toBe('Carte request — 3 ideas');
    expect(mail.text).toContain(`Email: ${VISITOR}`);
    expect(mail.text).toContain('Website: visitor-site.ca');
    expect(mail.text).toContain('Newsletter: no');
    expect(mail.text).toContain('Page locale: fr');
    expect(mail.text).toMatch(/Sent at: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/);
    expect(mail.text).toContain('Newsletter label shown: none (checkbox hidden until phase 5e)');
  });

  it('no site: subject "first-site essentials", website row "No site yet"', async () => {
    await call('POST', { ...VALID, website: '', noSite: true, locale: 'es' });
    const mail = sendMail.mock.calls[0][0];
    expect(mail.subject).toBe('Carte request — first-site essentials');
    expect(mail.text).toContain('Website: No site yet');
    expect(mail.text).toContain('Page locale: es');
  });

  it('newsletter true → "Newsletter: YES (box ticked)"', async () => {
    await call('POST', { ...VALID, newsletter: true });
    expect(sendMail.mock.calls[0][0].text).toContain('Newsletter: YES (box ticked)');
  });

  it('HTML body escapes visitor input', async () => {
    await call('POST', { ...VALID, website: 'x.ca/<script>alert(1)</script>' });
    const { html } = sendMail.mock.calls[0][0];
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('no CONTACT_RECIPIENT → contact@magnetomarketing.co', async () => {
    delete process.env.CONTACT_RECIPIENT;
    await call('POST', VALID);
    expect(sendMail.mock.calls[0][0].to).toBe('contact@magnetomarketing.co');
  });

  it('sendMail rejects → 500 delivery, no error text or env in the response', async () => {
    sendMail.mockRejectedValue(new Error('535 auth failed for user-placeholder'));
    const res = await call('POST', VALID);
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ success: false, code: 'delivery' });
  });

  it('incomplete SMTP config → 500 delivery, no transport', async () => {
    delete process.env.SMTP_PASS;
    const res = await call('POST', VALID);
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ success: false, code: 'delivery' });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
    expect(logged()).not.toContain('pass-placeholder');
  });

  it('non-object body → timing drop (no elapsedMs), not a crash', async () => {
    const res = await call('POST', 'not json');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ success: true });
  });

  it('requestRows: fixed timestamp', () => {
    const rows = requestRows(
      { website: '', noSite: true, email: VISITOR, newsletter: false, locale: 'en' },
      new Date('2026-12-03T12:00:00.000Z'),
    );
    expect(rows).toContainEqual(['Sent at', '2026-12-03T12:00:00.000Z']);
  });
});
