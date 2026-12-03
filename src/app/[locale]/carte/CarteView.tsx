'use client';
// Page view ↔ confirm view on the same URL, selected by the fragment (carte spec §5.7, D-4). The fragment never reaches
// the server; no cookies, no web storage.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { trackVcardTap, type VcardPlacement } from './analytics';
import { CarteRequestForm } from './CarteRequestForm';

type View = { name: 'page' } | { name: 'confirm'; fromVcard: boolean };
type Opener = 'hero-vcard' | 'closing-vcard' | 'ideas';
type Token = 'saved' | 'ideas';

/** Fragment tokens. No element may use them as an id (the browser would scroll to it). */
export const CARTE_TOKENS = { saved: '#saved', ideas: '#ideas' } as const;

const OpenContext = createContext<(token: Token, opener: Opener) => void>(() => {});

/** #saved / #ideas select a view; an empty fragment returns to the page; #work and anything else are ignored. */
function viewFromHash(hash: string): View | null {
  if (hash === CARTE_TOKENS.saved) return { name: 'confirm', fromVcard: true };
  if (hash === CARTE_TOKENS.ideas) return { name: 'confirm', fromVcard: false };
  if (hash === '' || hash === '#') return { name: 'page' };
  return null;
}

export function CarteView({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const c = t.carte;
  // SSR and the first client render show the page; the fragment is read after mount (reload shows the page briefly).
  const [view, setView] = useState<View>({ name: 'page' });
  const [sent, setSent] = useState(false);
  const opener = useRef<Opener | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      const next = viewFromHash(window.location.hash);
      if (next) setView(next);
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    if (view.name !== 'confirm') return;
    // Not smooth, even though html:has(.carte) scrolls smoothly (spec §5.7).
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    titleRef.current?.focus();
  }, [view]);

  const open = useCallback((token: Token, from: Opener) => {
    opener.current = from;
    // Fragment only: the query (?lang=en) is kept, nothing is requested, no hashchange fires.
    window.history.replaceState(null, '', CARTE_TOKENS[token]);
    setSent(false);
    setView({ name: 'confirm', fromVcard: token === 'saved' });
  }, []);

  const back = () => {
    // After a reload there is no opener: the control that leads to this view.
    const fallback: Opener = view.name === 'confirm' && view.fromVcard ? 'hero-vcard' : 'ideas';
    const target = opener.current ?? fallback;
    opener.current = null;
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setSent(false);
    setView({ name: 'page' });
    // Once the page view is visible again.
    requestAnimationFrame(() => {
      pageRef.current?.querySelector<HTMLElement>(`[data-carte-opener="${target}"]`)?.focus();
    });
  };

  return (
    <OpenContext.Provider value={open}>
      <div ref={pageRef} className="carte__view" hidden={view.name !== 'page'}>
        {children}
      </div>
      {view.name === 'confirm' && (
        <section className="carte__confirm" aria-labelledby="carte-confirm-title">
          {view.fromVcard && (
            <div className="carte__status" role="status">
              <CheckIcon />
              <div>
                <p className="carte__status-title">{c.confirm.statusTitle}</p>
                <p className="carte__status-text">{c.confirm.statusBody}</p>
              </div>
            </div>
          )}
          <p className="carte__eyebrow">{c.offer.eyebrow}</p>
          <h2 className="carte__confirm-title" id="carte-confirm-title" tabIndex={-1} ref={titleRef}>
            {c.confirm.title}
          </h2>
          <p className="carte__offer-text">{c.offer.noSite}</p>
          <CarteRequestForm onSuccess={() => setSent(true)} />
          <button type="button" className="carte__back" onClick={back}>
            {sent ? c.confirm.backAfterSuccess : c.confirm.back}
          </button>
        </section>
      )}
    </OpenContext.Provider>
  );
}

/** Real link to the static .vcf. No preventDefault: the file request starts while the view switches (spec §5.7). */
export function CarteVcardLink({
  href,
  placement,
  className,
  children,
}: {
  href: string;
  placement: VcardPlacement;
  className: string;
  children: React.ReactNode;
}) {
  const open = useContext(OpenContext);
  const { locale } = useI18n();
  const opener: Opener = placement === 'hero' ? 'hero-vcard' : 'closing-vcard';
  return (
    <a
      href={href}
      className={className}
      data-carte-opener={opener}
      onClick={() => {
        open('saved', opener);
        trackVcardTap(locale, placement);
      }}
    >
      {children}
    </a>
  );
}

/** "Get my ideas": href="#ideas" works without JS; with JS it switches like the vCard link (no history entry). */
export function CarteIdeasLink({ className, children }: { className: string; children: React.ReactNode }) {
  const open = useContext(OpenContext);
  return (
    <a
      href={CARTE_TOKENS.ideas}
      className={className}
      data-carte-opener="ideas"
      onClick={(event) => {
        event.preventDefault();
        open('ideas', 'ideas');
      }}
    >
      {children}
    </a>
  );
}

function CheckIcon() {
  return (
    <svg className="carte__status-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12l3 3 5-6" />
    </svg>
  );
}

export default CarteView;
