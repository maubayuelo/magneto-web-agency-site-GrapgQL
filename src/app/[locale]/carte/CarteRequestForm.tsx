'use client';
// Carte "3 ideas" request form (carte spec §5.10), following ContactForm: shared validator before fetch, inline field
// errors with focus on the first one, role="alert" on send failure (values kept), role="status" success block.
import React, { useEffect, useId, useRef, useState } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { format } from '@/i18n/dictionary';
import { localizePath } from '@/i18n/paths';
import {
  CARTE_FIELDS,
  CARTE_HONEYPOT,
  CARTE_LIMITS,
  validateCarteRequest,
  type CarteField,
} from '@/utils/carte-request';
import { trackRequestSent } from './analytics';

type Status = 'idle' | 'sending' | 'success' | 'failed' | 'offline';

export function CarteRequestForm({ onSuccess }: { onSuccess?: () => void }) {
  const { t, locale } = useI18n();
  const f = t.carte.form;
  const uid = useId();
  const id = (key: string) => `${uid}-${key}`;

  const [website, setWebsite] = useState('');
  const [noSite, setNoSite] = useState(false);
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [invalid, setInvalid] = useState<CarteField[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [sentTo, setSentTo] = useState('');
  // Starts when the form mounts (the confirm view opens); the server drops sends under its threshold.
  const startedAt = useRef(0);
  const refs = useRef<Partial<Record<CarteField, HTMLInputElement | null>>>({});
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const showInvalid = (fields: CarteField[]) => {
    const ordered = CARTE_FIELDS.filter((field) => fields.includes(field));
    setInvalid(ordered);
    if (ordered[0]) refs.current[ordered[0]]?.focus();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;
    // newsletter: false while the checkbox is hidden (until phase 5e).
    const result = validateCarteRequest({ website, noSite, email, newsletter: false, locale });
    if (!result.ok) {
      setStatus('idle');
      showInvalid(result.fields);
      return;
    }
    setInvalid([]);
    setStatus('sending');
    try {
      const res = await fetch('/api/carte-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...result.value, [CARTE_HONEYPOT]: honeypot, elapsedMs: Date.now() - startedAt.current }),
      });
      const body: unknown = await res.json().catch(() => null);
      const data = (body && typeof body === 'object' ? body : {}) as { success?: unknown; fields?: unknown };
      if (res.ok && data.success === true) {
        setSentTo(result.value.email);
        setStatus('success');
        trackRequestSent(locale, !result.value.noSite);
        onSuccess?.();
        return;
      }
      if (res.status === 400 && Array.isArray(data.fields)) {
        const fields = data.fields.filter((x): x is CarteField => CARTE_FIELDS.includes(x as CarteField));
        if (fields.length > 0) {
          setStatus('idle');
          showInvalid(fields);
          return;
        }
      }
      setStatus('failed');
    } catch (error: unknown) {
      console.error('CarteRequestForm submit error:', error);
      setStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'failed');
    }
  };

  if (status === 'success') {
    return (
      <div className="carte__success" role="status" tabIndex={-1} ref={successRef}>
        <p className="carte__success-title">{f.successTitle}</p>
        <p className="carte__success-text">{format(f.successBody, { email: sentTo })}</p>
      </div>
    );
  }

  const fieldProps = (field: CarteField) => {
    const isInvalid = invalid.includes(field);
    return {
      id: id(field),
      ref: (el: HTMLInputElement | null) => {
        refs.current[field] = el;
      },
      'aria-invalid': isInvalid || undefined,
      'aria-describedby': isInvalid ? id(`${field}-error`) : undefined,
    };
  };
  const sending = status === 'sending';

  return (
    <form className="carte__form" onSubmit={handleSubmit} noValidate aria-busy={sending}>
      <div className="carte__field">
        <label className="carte__label" htmlFor={id('website')}>{f.websiteLabel}</label>
        <input
          {...fieldProps('website')}
          className="carte__input"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder={f.websitePlaceholder}
          maxLength={CARTE_LIMITS.website}
          aria-required={noSite ? undefined : 'true'}
          disabled={noSite}
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
        {invalid.includes('website') && (
          <p id={id('website-error')} className="form-field__error">{f.errors.website}</p>
        )}
        <label className="carte__check">
          <input
            type="checkbox"
            checked={noSite}
            onChange={(e) => {
              const checked = e.target.checked;
              setNoSite(checked);
              if (checked) {
                setWebsite('');
                setInvalid((current) => current.filter((field) => field !== 'website'));
              }
            }}
          />
          {f.noSiteLabel}
        </label>
      </div>

      <div className="carte__field">
        <label className="carte__label" htmlFor={id('email')}>{f.emailLabel}</label>
        <input
          {...fieldProps('email')}
          className="carte__input"
          type="email"
          autoComplete="email"
          placeholder={f.emailPlaceholder}
          maxLength={CARTE_LIMITS.email}
          aria-required="true"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {invalid.includes('email') && <p id={id('email-error')} className="form-field__error">{f.errors.email}</p>}
      </div>

      {/* Honeypot: off-screen, never filled by a person; a name autofill doesn't recognize. */}
      <div className="carte__hp" aria-hidden="true">
        <input
          type="text"
          name={CARTE_HONEYPOT}
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Newsletter checkbox and identification line: hidden until phase 5e (copy v1.2). */}
      <p className="carte__privacy">
        {f.privacyLine}{' '}
        <a href={localizePath('/privacy-policy', locale)}>{f.privacyLinkText}</a>
      </p>

      {(status === 'failed' || status === 'offline') && (
        <div className="carte__alert" role="alert">
          {status === 'offline' ? f.errors.network : f.errors.generic}
        </div>
      )}

      <button type="submit" className="btn btn-primary carte__submit" disabled={sending}>
        {sending ? f.submitting : f.submit}
      </button>
    </form>
  );
}

export default CarteRequestForm;
