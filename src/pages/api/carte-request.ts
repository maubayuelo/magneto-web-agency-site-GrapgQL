import type { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';
import { CARTE_HONEYPOT, validateCarteRequest, type CarteRequest } from '@/utils/carte-request';

// Same SMTP setup as /api/contact, duplicated on purpose (carte spec §5.10); contact.ts is not changed.
// src/types/nodemailer.d.ts declares neither `tls` nor `replyTo`; both are standard nodemailer options.
type TransportOptions = Parameters<typeof nodemailer.createTransport>[0] & { tls?: { servername: string } };
type MailOptions = Parameters<ReturnType<typeof nodemailer.createTransport>['sendMail']>[0] & { replyTo: string };

// No response carries error text, delivery details or env information: the detail stays in the server logs.
type CarteResponse =
  | { success: true; delivered?: false }
  | { success: false; code: 'method' | 'validation' | 'delivery' | 'server'; fields?: string[] };

/**
 * Below this, a submit is treated as a bot (silent drop). The client timer starts when the confirm view mounts, and an
 * autofilled real submit takes ~2 s. The spec said 3000 ms; lowered to 1000 ms (approved deviation, 2026-12-03).
 */
export const CARTE_MIN_ELAPSED_MS = 1000;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Email rows: internal, in EN. */
export function requestRows(request: CarteRequest, now: Date = new Date()): [string, string][] {
  return [
    ['Email', request.email],
    ['Website', request.noSite ? 'No site yet' : request.website],
    ['Newsletter', request.newsletter ? 'YES (box ticked)' : 'no'],
    ['Page locale', request.locale],
    ['Sent at', now.toISOString()],
    // The checkbox is hidden until phase 5e, so no label was shown (approved deviation).
    ['Newsletter label shown', 'none (checkbox hidden until phase 5e)'],
  ];
}

/** CR/LF stripped: nothing may start a new header line. */
export const requestSubject = (request: CarteRequest) =>
  `Carte request — ${request.noSite ? 'first-site essentials' : '3 ideas'}`.replace(/[\r\n]+/g, ' ');

export async function sendCarteEmail(request: CarteRequest): Promise<{ success: boolean; message: string }> {
  try {
    const SMTP_HOST = process.env.SMTP_HOST;
    const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
    const SMTP_USER = process.env.SMTP_USER;
    const SMTP_PASS = process.env.SMTP_PASS;
    const CONTACT_RECIPIENT = process.env.CONTACT_RECIPIENT || 'contact@magnetomarketing.co';

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      console.warn('Carte request: SMTP configuration is incomplete (SMTP_HOST, SMTP_USER and SMTP_PASS are required)');
      return { success: false, message: 'SMTP not configured' };
    }

    // TLS verification stays on; SMTP_TLS_SERVERNAME covers a certificate name that differs from the host.
    const SMTP_TLS_SERVERNAME = process.env.SMTP_TLS_SERVERNAME || undefined;
    const transportOpts: TransportOptions = {
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      ...(SMTP_TLS_SERVERNAME ? { tls: { servername: SMTP_TLS_SERVERNAME } } : {}),
    };
    const transporter = nodemailer.createTransport(transportOpts);

    const rows = requestRows(request);
    const mailOptions: MailOptions = {
      from: process.env.EMAIL_FROM || SMTP_USER,
      to: CONTACT_RECIPIENT,
      replyTo: request.email,
      subject: requestSubject(request),
      text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
      html: `
      <p>New carte request</p>
      <ul>
        ${rows.map(([label, value]) => `<li><strong>${label}:</strong> ${escapeHtml(value)}</li>`).join('\n        ')}
      </ul>
    `,
    };
    await transporter.sendMail(mailOptions);
    return { success: true, message: 'Email sent' };
  } catch (err: unknown) {
    console.error('Carte request sendMail error:', err instanceof Error ? err.stack || err.message : err);
    return { success: false, message: 'Failed to send email' };
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<CarteResponse>) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, code: 'method' });
  }

  try {
    const body: unknown = req.body;
    const raw = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
    const honeypot = raw[CARTE_HONEYPOT];
    const elapsed = raw.elapsedMs;
    const tooFast = typeof elapsed !== 'number' || !Number.isFinite(elapsed) || elapsed < CARTE_MIN_ELAPSED_MS;
    if ((typeof honeypot === 'string' && honeypot.trim()) || tooFast) {
      // Silent success: bots get no signal. No PII in the log.
      console.warn(`Carte request dropped (${tooFast ? 'timing' : 'honeypot'})`);
      return res.status(200).json({ success: true });
    }

    const result = validateCarteRequest(raw);
    if (!result.ok) return res.status(400).json({ success: false, code: 'validation', fields: result.fields });

    // Local dry-run, checked before any transport is created. Never set in Vercel.
    if (String(process.env.DISABLE_SMTP || '').trim() === '1') {
      console.warn('DISABLE_SMTP=1: carte request not delivered');
      return res.status(200).json({ success: true, delivered: false });
    }

    const mail = await sendCarteEmail(result.value);
    if (!mail.success) {
      console.error('Carte request delivery failed:', mail.message);
      return res.status(500).json({ success: false, code: 'delivery' });
    }
    return res.status(200).json({ success: true });
  } catch (err: unknown) {
    console.error('Carte request handler error:', err);
    return res.status(500).json({ success: false, code: 'server' });
  }
}
