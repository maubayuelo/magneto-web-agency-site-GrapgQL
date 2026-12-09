import type { Metadata } from 'next';
import Image from 'next/image';
import { DEFAULT_LOCALE, getEnabledLocales, isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionary';
import { localizePath } from '@/i18n/paths';
import { CARTE_CHOICE_PARAM } from '@/i18n/routing';
import { pageMetadata } from '@/utils/page-metadata';
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher';
import { CalendlyButton } from '@/components/atoms/CalendlyButton';
import WpResponsiveImage from '@/components/atoms/WpResponsiveImage';
import { PrivacyChoicesButton } from '@/components/organisms/ConsentBanner/PrivacyChoicesButton';
import { isAnalyticsConfigured } from '@/utils/analytics';
import { getCarteData } from './api';
import { CARTE_CONTACT, vcardPath } from './contact';
import { CarteIdeasLink, CarteVcardLink, CarteView } from './CarteView';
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

      {/* Page view; CarteView swaps in the confirm view for #saved / #ideas (spec §5.7). Top bar and footer stay. */}
      <CarteView>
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
            <li>
              {/* In-page link (copy v1.3). #work is not a view token: CarteView only reacts to #saved / #ideas. */}
              <a className="carte__chip carte__chip--link" href="#work">{c.chips.work}</a>
            </li>
          </ul>
          <CarteVcardLink className="btn btn-primary carte__save" href={vcardPath(locale)} placement="hero">
            <AddPersonIcon />
            {c.saveContact}
          </CarteVcardLink>
        </section>

        <section className="carte__offer" aria-labelledby="carte-offer-title">
          <p className="carte__eyebrow">{c.offer.eyebrow}</p>
          <h2 className="carte__offer-title" id="carte-offer-title">{c.offer.title}</h2>
          <p className="carte__offer-text">{c.offer.noSite}</p>
          {/* A link, not a <button> (recorded deviation): it sets #ideas even without JS. */}
          <CarteIdeasLink className="btn btn-secondary carte__ideas">{c.offer.cta}</CarteIdeasLink>
        </section>

        <CalendlyButton variant="link" className="carte__book" utmContent="carte_top">
          {c.bookCall}
          <ArrowIcon />
        </CalendlyButton>

        {services.length > 0 && (
          <section className="carte__section" aria-labelledby="carte-services-title">
            <h2 className="carte__section-title" id="carte-services-title">{c.services.heading}</h2>
            <ul className="carte__services">
              {services.map((s) => (
                <li key={s.title} className="carte__service">
                  <h3 className="carte__service-title">{s.title}</h3>
                  {s.tagline && <p className="carte__service-text">{s.tagline}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {projects.length > 0 && (
          <section className="carte__section carte__section--work" id="work" aria-labelledby="carte-work-title">
            <div className="carte__work-head">
              <h2 className="carte__section-title" id="carte-work-title">{c.work.heading}</h2>
              <span className="carte__swipe" aria-hidden="true">{c.work.swipeHint}</span>
            </div>
            {/* Native scroll-snap; the card links are focusable, so keyboard users can scroll the list. */}
            <ul className="carte__work" aria-label={c.work.listLabel}>
              {projects.map((p) => (
                <li key={p.slug} className="carte__work-item">
                  <a className="carte__work-link" href={localizePath(`/projects/${p.slug}`, locale)}>
                    {/* Decorative (alt=""): the link is named by the title + line. altText is blanked because
                        WpResponsiveImage falls back to it when alt is empty. */}
                    {p.image ? (
                      <WpResponsiveImage
                        image={{ ...p.image, altText: '' }}
                        alt=""
                        className="carte__work-image"
                        width={280}
                        height={175}
                        sizes="320px"
                      />
                    ) : (
                      <span className="carte__work-image carte__work-image--empty" aria-hidden="true" />
                    )}
                    <h3 className="carte__work-title">{p.title}</h3>
                    {p.lineKey && <p className="carte__work-text">{c.work.lines[p.lineKey]}</p>}
                  </a>
                </li>
              ))}
            </ul>
            <a className="carte__see-all" href={localizePath('/projects', locale)}>{c.work.seeAll}</a>
          </section>
        )}

        <section className="carte__closing" aria-labelledby="carte-closing-title">
          <h2 className="carte__closing-title" id="carte-closing-title">{c.closing.title}</h2>
          <p className="carte__closing-text">{c.closing.body}</p>
          <CalendlyButton variant="primary" className="carte__closing-book" utmContent="carte_closing">
            {c.closing.bookCall}
          </CalendlyButton>
          <ul className="carte__rows">
            <li>
              <a className="carte__row" href={`mailto:${CARTE_CONTACT.email}`}>
                {CARTE_CONTACT.email}
                <span className="carte__row-action">{c.closing.emailAction}</span>
              </a>
            </li>
            <li>
              {/* sms:, not tel: (copy v1.3). */}
              <a className="carte__row" href={`sms:${CARTE_CONTACT.phoneE164}`}>
                {c.closing.phoneDisplay}
                <span className="carte__row-action">{c.closing.phoneAction}</span>
              </a>
            </li>
            <li>
              {/* Copy v1.5: visible "LinkedIn"; the accessible name contains it (WCAG 2.5.3). Always rendered. */}
              <a
                className="carte__row"
                href={CARTE_CONTACT.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={c.closing.linkedinName}
              >
                {c.closing.linkedinLabel}
                <span className="carte__row-action carte__row-action--icon" aria-hidden="true">
                  <ExternalIcon />
                </span>
              </a>
            </li>
            <li>
              <CarteVcardLink className="carte__row" href={vcardPath(locale)} placement="closing">
                {c.closing.vcardLabel}
                <span className="carte__row-action">{c.closing.vcardAction}</span>
              </CarteVcardLink>
            </li>
          </ul>
        </section>
      </CarteView>

      <div className="carte__footer">
        <span>{c.footer.copyright}</span>
        <a className="carte__footer-link" href={localizePath('/privacy-policy', locale)}>{t.common.privacyPolicy}</a>
        {isAnalyticsConfigured() && <PrivacyChoicesButton />}
      </div>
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

function ExternalIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M7 17L17 7M17 7H7M17 7V17" />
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
