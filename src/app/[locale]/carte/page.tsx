import type { Metadata } from 'next';
import { DEFAULT_LOCALE, isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionary';
import { localizePath } from '@/i18n/paths';
import { pageMetadata } from '@/utils/page-metadata';
import { getCarteData } from './api';
import { CARTE_CONTACT } from './contact';

type CartePageProps = { params: Promise<{ locale: string }> };

// No getPageExists gate (spec §5.1): copy is in the dictionaries; a CMS error only hides WHAT I DO / WORK.
export default async function CartePage({ params }: CartePageProps) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const { projects, services } = await getCarteData(locale);

  // Provisional markup (step 5). Steps 6–7 replace it with the first screen, WHAT I DO, WORK and closing card.
  return (
    <div className="carte">
      <h1>{CARTE_CONTACT.name}</h1>
      {services.length > 0 && (
        <section>
          <h2>{t.carte.services.heading}</h2>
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
          <h2>{t.carte.work.heading}</h2>
          <ul aria-label={t.carte.work.listLabel}>
            {projects.map((p) => (
              <li key={p.slug}>
                <a href={localizePath(`/projects/${p.slug}`, locale)}>
                  <h3>{p.title}</h3>
                  {p.lineKey && <p>{t.carte.work.lines[p.lineKey]}</p>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export async function generateMetadata({ params }: CartePageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return { ...pageMetadata(t.carte.meta), robots: { index: false, follow: true } };
}
