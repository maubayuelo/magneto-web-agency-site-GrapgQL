/// <reference types="vitest" />
import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { gtagEvent } from '@/utils/analytics';
import { I18nProvider } from '@/i18n/I18nProvider';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/config';
import { CarteIdeasLink, CarteVcardLink, CarteView } from './CarteView';

vi.mock('@/utils/analytics', () => ({ gtagEvent: vi.fn() }));
// The form is covered by CarteRequestForm.test.tsx; here it only has to exist.
vi.mock('./CarteRequestForm', () => ({
  CarteRequestForm: ({ onSuccess }: { onSuccess?: () => void }) => (
    <button type="button" data-testid="fake-success" onClick={onSuccess}>fake form</button>
  ),
}));
// Vitest uses the classic JSX runtime (Known debt).
(globalThis as { React?: typeof React }).React = React;

const setUrl = (url: string) => window.history.replaceState(null, '', url);

function renderView(locale: Locale = 'en') {
  return render(
    <I18nProvider locale={locale} dictionary={getDictionary(locale)}>
      <CarteView>
        <section>
          <CarteVcardLink className="hero" href={`/vcard/mauricio-bayuelo-${locale}.vcf`} placement="hero">Hero vCard</CarteVcardLink>
          <CarteIdeasLink className="ideas">Get my ideas</CarteIdeasLink>
          <a href="#work">Work chip</a>
          <CarteVcardLink className="closing" href={`/vcard/mauricio-bayuelo-${locale}.vcf`} placement="closing">Closing vCard</CarteVcardLink>
        </section>
      </CarteView>
    </I18nProvider>,
  );
}

const pageView = (container: HTMLElement) => container.querySelector('.carte__view') as HTMLElement;

describe('CarteView', () => {
  const c = getDictionary('en').carte;
  let scrollTo: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.mocked(gtagEvent).mockClear();
    scrollTo = vi.fn();
    window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
    setUrl('/carte');
    localStorage.clear();
    sessionStorage.clear();
  });

  it('no fragment: page view only', () => {
    const { container } = renderView();
    expect(pageView(container)).not.toHaveAttribute('hidden');
    expect(screen.queryByRole('heading', { level: 2, name: c.confirm.title })).toBeNull();
  });

  it('#saved on mount (reload): confirm view with the status box, heading focused, page hidden', async () => {
    setUrl('/carte#saved');
    const { container } = renderView();
    const title = await screen.findByRole('heading', { level: 2, name: c.confirm.title });
    expect(screen.getByRole('status')).toHaveTextContent(c.confirm.statusTitle);
    expect(pageView(container)).toHaveAttribute('hidden');
    await waitFor(() => expect(title).toHaveFocus());
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
  });

  it('#ideas on mount: confirm view without the status box', async () => {
    setUrl('/carte#ideas');
    renderView();
    await screen.findByRole('heading', { level: 2, name: c.confirm.title });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('#work is not a view token: on mount and on hashchange the view does not change', async () => {
    setUrl('/carte#work');
    const { container } = renderView();
    expect(pageView(container)).not.toHaveAttribute('hidden');

    act(() => {
      setUrl('/carte#ideas');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await screen.findByRole('heading', { level: 2, name: c.confirm.title });
    act(() => {
      setUrl('/carte#work');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('heading', { level: 2, name: c.confirm.title })).toBeInTheDocument();
  });

  it.each([
    ['hero', 'Hero vCard'],
    ['closing', 'Closing vCard'],
  ] as const)('%s vCard link: not prevented, #saved, GA carte_vcard_tap with placement', async (placement, name) => {
    setUrl('/carte?lang=en');
    const replace = vi.spyOn(window.history, 'replaceState');
    renderView();
    const link = screen.getByRole('link', { name });
    expect(link).toHaveAttribute('href', '/vcard/mauricio-bayuelo-en.vcf');
    expect(link).not.toHaveAttribute('download');

    const notPrevented = fireEvent.click(link);
    expect(notPrevented).toBe(true);
    expect(replace).toHaveBeenLastCalledWith(null, '', '#saved');
    expect(window.location.search).toBe('?lang=en');
    expect(window.location.hash).toBe('#saved');
    expect(gtagEvent).toHaveBeenCalledTimes(1);
    expect(gtagEvent).toHaveBeenCalledWith('carte_vcard_tap', { locale: 'en', placement });
    expect(await screen.findByRole('status')).toHaveTextContent(c.confirm.statusTitle);
    replace.mockRestore();
  });

  it('FR: the GA event carries the page locale', () => {
    setUrl('/fr/carte');
    renderView('fr');
    fireEvent.click(screen.getByRole('link', { name: 'Hero vCard' }));
    expect(gtagEvent).toHaveBeenCalledWith('carte_vcard_tap', { locale: 'fr', placement: 'hero' });
  });

  it('"Get my ideas": #ideas, no status box, no GA event', async () => {
    renderView();
    fireEvent.click(screen.getByRole('link', { name: 'Get my ideas' }));
    await screen.findByRole('heading', { level: 2, name: c.confirm.title });
    expect(window.location.hash).toBe('#ideas');
    expect(screen.queryByRole('status')).toBeNull();
    expect(gtagEvent).not.toHaveBeenCalled();
  });

  it('"No thanks": page view, fragment removed (query kept), focus back on the opener', async () => {
    setUrl('/carte?lang=en');
    const { container } = renderView();
    const closing = screen.getByRole('link', { name: 'Closing vCard' });
    fireEvent.click(closing);
    fireEvent.click(await screen.findByRole('button', { name: c.confirm.back }));
    expect(pageView(container)).not.toHaveAttribute('hidden');
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/carte?lang=en');
    await waitFor(() => expect(closing).toHaveFocus());
  });

  it.each([
    ['#saved', 'Hero vCard'],
    ['#ideas', 'Get my ideas'],
  ])('after a reload on %s, "No thanks" focuses %s', async (hash, name) => {
    setUrl(`/carte${hash}`);
    renderView();
    fireEvent.click(await screen.findByRole('button', { name: c.confirm.back }));
    await waitFor(() => expect(screen.getByRole('link', { name })).toHaveFocus());
  });

  it('after success the back button reads backAfterSuccess; reopening resets it', async () => {
    renderView();
    fireEvent.click(screen.getByRole('link', { name: 'Get my ideas' }));
    fireEvent.click(await screen.findByTestId('fake-success'));
    const back = screen.getByRole('button', { name: c.confirm.backAfterSuccess });
    fireEvent.click(back);
    fireEvent.click(screen.getByRole('link', { name: 'Get my ideas' }));
    expect(await screen.findByRole('button', { name: c.confirm.back })).toBeInTheDocument();
  });

  it('stores nothing: no cookie, no web storage; no element uses a token as id', async () => {
    const { container } = renderView();
    fireEvent.click(screen.getByRole('link', { name: 'Hero vCard' }));
    fireEvent.click(await screen.findByRole('button', { name: c.confirm.back }));
    fireEvent.click(screen.getByRole('link', { name: 'Get my ideas' }));
    expect(document.cookie).toBe('');
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(container.querySelector('#saved, #ideas')).toBeNull();
  });
});
