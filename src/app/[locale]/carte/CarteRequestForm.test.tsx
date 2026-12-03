/// <reference types="vitest" />
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { gtagEvent } from '@/utils/analytics';
import { I18nProvider } from '@/i18n/I18nProvider';
import { format, getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/config';
import { CarteRequestForm } from './CarteRequestForm';

vi.mock('@/utils/analytics', () => ({ gtagEvent: vi.fn() }));
// Vitest uses the classic JSX runtime (Known debt).
(globalThis as { React?: typeof React }).React = React;

const EMAIL = 'visitor@example.com';
const SITE = 'visitor-site.ca';

const json = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

function renderForm(locale: Locale = 'en', onSuccess?: () => void) {
  const t = getDictionary(locale);
  const utils = render(
    <I18nProvider locale={locale} dictionary={t}>
      <CarteRequestForm onSuccess={onSuccess} />
    </I18nProvider>,
  );
  const f = t.carte.form;
  return {
    ...utils,
    f,
    website: () => screen.getByLabelText(f.websiteLabel) as HTMLInputElement,
    email: () => screen.getByLabelText(f.emailLabel) as HTMLInputElement,
    noSite: () => screen.getByRole('checkbox', { name: f.noSiteLabel }) as HTMLInputElement,
    submit: () => fireEvent.click(screen.getByRole('button', { name: f.submit })),
  };
}

/** Every GA call so far, as text: must never contain the visitor's email or website. */
const gaText = () => JSON.stringify(vi.mocked(gtagEvent).mock.calls);

describe('CarteRequestForm', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.mocked(gtagEvent).mockClear();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(['en', 'fr', 'es'] as const)('%s: fields, privacy line, honeypot; newsletter hidden', (locale) => {
    const { container, f, website, email, noSite } = renderForm(locale);
    expect(website()).toHaveAttribute('type', 'text');
    expect(website()).toHaveAttribute('inputmode', 'url');
    expect(website()).toHaveAttribute('autocomplete', 'url');
    expect(email()).toHaveAttribute('type', 'email');
    expect(email()).toHaveAttribute('autocomplete', 'email');
    expect(noSite()).not.toBeChecked();
    expect(container.querySelector('form')).toHaveAttribute('novalidate');

    const prefix = locale === 'en' ? '' : `/${locale}`;
    expect(screen.getByRole('link', { name: f.privacyLinkText })).toHaveAttribute('href', `${prefix}/privacy-policy`);
    expect(container.textContent).toContain(f.privacyLine);
    expect(container.textContent).not.toContain(f.newsletterLabel);
    expect(container.textContent).not.toContain(f.identificationLine);
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);

    const hp = container.querySelector('input[name="carte_hp"]')!;
    expect(hp).toHaveAttribute('tabindex', '-1');
    expect(hp).toHaveAttribute('autocomplete', 'off');
    expect(hp.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(container.querySelector('input[name="company"]')).toBeNull();
  });

  it('empty submit: inline errors, aria-invalid, focus on the website field, no request', async () => {
    const { f, website, email, submit } = renderForm();
    submit();
    expect(await screen.findByText(f.errors.website)).toBeInTheDocument();
    expect(screen.getByText(f.errors.email)).toBeInTheDocument();
    expect(website()).toHaveAttribute('aria-invalid', 'true');
    expect(email()).toHaveAttribute('aria-invalid', 'true');
    expect(website().getAttribute('aria-describedby')).toBe(screen.getByText(f.errors.website).id);
    expect(website()).toHaveFocus();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('bad email only: focus on email', async () => {
    const { f, website, email, submit } = renderForm();
    fireEvent.change(website(), { target: { value: SITE } });
    fireEvent.change(email(), { target: { value: 'nope' } });
    submit();
    expect(await screen.findByText(f.errors.email)).toBeInTheDocument();
    expect(screen.queryByText(f.errors.website)).toBeNull();
    expect(email()).toHaveFocus();
  });

  it('"no site yet": website disabled, cleared, its error removed', async () => {
    const { f, website, noSite, submit } = renderForm();
    fireEvent.change(website(), { target: { value: 'half typed' } });
    submit();
    await screen.findByText(f.errors.website);
    fireEvent.click(noSite());
    expect(website()).toBeDisabled();
    expect(website()).toHaveValue('');
    expect(screen.queryByText(f.errors.website)).toBeNull();
  });

  it('request body: exact fields, newsletter false, honeypot, elapsedMs', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(1_000_000);
    fetchMock.mockReturnValue(json(200, { success: true }));
    const { website, email, submit } = renderForm('fr');
    now.mockReturnValue(1_004_200);
    fireEvent.change(website(), { target: { value: ` ${SITE} ` } });
    fireEvent.change(email(), { target: { value: EMAIL } });
    submit();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/carte-request');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      website: SITE,
      noSite: false,
      email: EMAIL,
      newsletter: false,
      locale: 'fr',
      carte_hp: '',
      elapsedMs: 4200,
    });
  });

  it('sending: button disabled with the submitting text, form aria-busy', async () => {
    let resolve!: (r: Response) => void;
    fetchMock.mockReturnValue(new Promise<Response>((r) => { resolve = r; }));
    const { container, f, website, email, submit } = renderForm();
    fireEvent.change(website(), { target: { value: SITE } });
    fireEvent.change(email(), { target: { value: EMAIL } });
    submit();
    const busy = await screen.findByRole('button', { name: f.submitting });
    expect(busy).toBeDisabled();
    expect(container.querySelector('form')).toHaveAttribute('aria-busy', 'true');
    resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    await screen.findByText(f.successTitle);
  });

  it.each([
    [false, SITE, true],
    [true, '', false],
  ])('success (noSite %s): status block focused, GA carte_request_sent has_site %s → %s; no PII', async (tickNoSite, site, hasSite) => {
    fetchMock.mockReturnValue(json(200, { success: true, delivered: false }));
    const onSuccess = vi.fn();
    const { f, website, email, noSite, submit } = renderForm('es', onSuccess);
    if (tickNoSite) fireEvent.click(noSite());
    else fireEvent.change(website(), { target: { value: site } });
    fireEvent.change(email(), { target: { value: EMAIL } });
    submit();
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent(f.successTitle);
    expect(status).toHaveTextContent(format(f.successBody, { email: EMAIL }));
    await waitFor(() => expect(status).toHaveFocus());
    expect(gtagEvent).toHaveBeenCalledTimes(1);
    expect(gtagEvent).toHaveBeenCalledWith('carte_request_sent', { locale: 'es', has_site: hasSite });
    expect(gaText()).not.toContain(EMAIL);
    expect(gaText()).not.toContain(SITE);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('400 with fields: inline errors from the server, no GA', async () => {
    fetchMock.mockReturnValue(json(400, { success: false, code: 'validation', fields: ['email'] }));
    const { f, website, email, submit } = renderForm();
    fireEvent.change(website(), { target: { value: SITE } });
    fireEvent.change(email(), { target: { value: EMAIL } });
    submit();
    expect(await screen.findByText(f.errors.email)).toBeInTheDocument();
    expect(email()).toHaveFocus();
    expect(gtagEvent).not.toHaveBeenCalled();
  });

  it('500: generic alert, values kept, no GA; a successful retry sends GA once', async () => {
    fetchMock.mockReturnValueOnce(json(500, { success: false, code: 'delivery' })).mockReturnValueOnce(json(200, { success: true }));
    const { f, website, email, submit } = renderForm();
    fireEvent.change(website(), { target: { value: SITE } });
    fireEvent.change(email(), { target: { value: EMAIL } });
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(f.errors.generic);
    expect(website()).toHaveValue(SITE);
    expect(email()).toHaveValue(EMAIL);
    expect(gtagEvent).not.toHaveBeenCalled();

    submit();
    await screen.findByText(f.successTitle);
    expect(gtagEvent).toHaveBeenCalledTimes(1);
  });

  it('offline (fetch rejects, navigator.onLine false): network alert, no GA', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const { f, website, email, submit } = renderForm();
    fireEvent.change(website(), { target: { value: SITE } });
    fireEvent.change(email(), { target: { value: EMAIL } });
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(f.errors.network);
    expect(gtagEvent).not.toHaveBeenCalled();
  });

  it('fetch rejects while online: generic alert', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const { f, website, email, submit } = renderForm();
    fireEvent.change(website(), { target: { value: SITE } });
    fireEvent.change(email(), { target: { value: EMAIL } });
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(f.errors.generic);
  });
});
