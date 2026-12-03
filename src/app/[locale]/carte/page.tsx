import type { Metadata } from 'next';
import Image from 'next/image';
import { DEFAULT_LOCALE, getEnabledLocales, isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionary';
import { localizePath } from '@/i18n/paths';
import { CARTE_CHOICE_PARAM } from '@/i18n/routing';
import { pageMetadata } from '@/utils/page-metadata';
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher';
import { CalendlyButton } from '@/components/atoms/CalendlyButton';
import { getCarteData } from './api';
import { CARTE_CONTACT, vcardPath } from './contact';
import './Carte.scss';

type CartePageProps = { params: Promise<{ locale: string }> };

// No getPageExists gate (spec §5.1): copy is in the dictionaries; a CMS error only hides WHAT I DO / WORK.
export default async function CartePage({ params }: CartePageProps) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const c = t.carte;
  const { projects, services } = await getCarteData(locale);

  return (
    <div className="carte">
      <div className="carte__topbar">
        <a className="carte__logo" href={localizePath('/', locale)}>
          <Image src="/assets/images/logo-magneto.svg" alt={t.header.logoAlt} width={96} height={35} priority />
        </a>
        <LanguageSwitcher
          locales={getEnabledLocales()}
          currentLocale={locale}
          label={t.header.languageSwitcher}
          className="carte__lang"
          choiceParam={CARTE_CHOICE_PARAM}
        />
      </div>

      <section className="carte__hero">
        <div className="carte__identity">
          <Image
            className="carte__portrait"
            src="/assets/images/mauricio-bayuelo.webp"
            alt={c.portraitAlt}
            width={72}
            height={72}
            priority
          />
          <div>
            <h1 className="carte__name">{CARTE_CONTACT.name}</h1>
            <p className="carte__role">{c.role}</p>
          </div>
        </div>
        <p className="carte__statement">{c.statement}</p>
        <ul className="carte__chips">
          <li className="carte__chip">{c.chips.languages}</li>
          <li className="carte__chip">{c.chips.work}</li>
        </ul>
        {/* Step 9: onClick → #saved + carte_vcard_tap (no preventDefault). */}
        <a className="btn btn-primary carte__save" href={vcardPath(locale)}>
          <AddPersonIcon />
          {c.saveContact}
        </a>
      </section>

      <section className="carte__offer" aria-labelledby="carte-offer-title">
        <p className="carte__eyebrow">{c.offer.eyebrow}</p>
        <h2 className="carte__offer-title" id="carte-offer-title">{c.offer.title}</h2>
        <p className="carte__offer-text">{c.offer.noSite}</p>
        {/* A link, not a <button> (recorded deviation): it sets #ideas without JS; CarteView listens to hashchange. */}
        <a className="btn btn-secondary carte__ideas" href="#ideas">{c.offer.cta}</a>
      </section>

      <CalendlyButton variant="link" className="carte__book" utmContent="carte_top">
        {c.bookCall}
        <ArrowIcon />
      </CalendlyButton>

      {/* Provisional (step 5) until step 7: WHAT I DO, WORK, closing card, footer. */}
      {services.length > 0 && (
        <section>
          <h2>{c.services.heading}</h2>
          <ul>
            {services.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                {s.tagline && <p>{s.tagline}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {projects.length > 0 && (
        <section>
          <h2>{c.work.heading}</h2>
          <ul aria-label={c.work.listLabel}>
            {projects.map((p) => (
              <li key={p.slug}>
                <a href={localizePath(`/projects/${p.slug}`, locale)}>
                  <h3>{p.title}</h3>
                  {p.lineKey && <p>{c.work.lines[p.lineKey]}</p>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// Decorative icons from the mockup; the link text carries the meaning.
function AddPersonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M19 8v6M22 11h-6" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" aria-hidden="true" focusable="false">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export async function generateMetadata({ params }: CartePageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return { ...pageMetadata(t.carte.meta), robots: { index: false, follow: true } };
}
