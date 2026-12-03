/// <reference types="vitest" />
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import CartePage, { generateMetadata } from './page';
import { getCarteData } from './api';
import { getDictionary } from '@/i18n/dictionary';
import type { CarteData } from './types';

vi.mock('./api', () => ({ getCarteData: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: vi.fn() }));
// Vitest uses the classic JSX runtime (Known debt).
(globalThis as { React?: typeof React }).React = React;

const DATA: CarteData = {
  services: [{ title: 'BUILD', tagline: 'Line B' }, { title: 'CARE', tagline: '' }],
  projects: [
    { slug: 'fashion-company-ecommerce', title: 'Dangel Wellness', image: null, lineKey: 'dangel' },
    { slug: 'new-project', title: 'New project', image: null, lineKey: null },
  ],
};

const renderPage = async (locale: string) => render(await CartePage({ params: Promise.resolve({ locale }) }));

const PATHNAME = { en: '/carte', fr: '/fr/carte', es: '/es/carte' } as const;
const HOME = { en: '/', fr: '/fr', es: '/es' } as const;

describe('Carte page: top bar and first screen', () => {
  beforeEach(() => {
    vi.mocked(getCarteData).mockReset().mockResolvedValue(DATA);
    vi.stubEnv('ENABLED_LOCALES', 'en,fr,es');
  });
  afterEach(() => vi.unstubAllEnvs());

  it.each(['en', 'fr', 'es'] as const)('%s: logo, switcher with ?lang=, hero, offer, book', async (locale) => {
    vi.mocked(usePathname).mockReturnValue(PATHNAME[locale]);
    const t = getDictionary(locale);
    const c = t.carte;
    const { container } = await renderPage(locale);

    const logo = screen.getByRole('link', { name: t.header.logoAlt });
    expect(logo).toHaveAttribute('href', HOME[locale]);

    const switcher = screen.getByRole('group', { name: t.header.languageSwitcher });
    expect(within(switcher).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/carte?lang=en',
      '/fr/carte?lang=fr',
      '/es/carte?lang=es',
    ]);
    const current = within(switcher).getAllByRole('link').filter((a) => a.getAttribute('aria-current') === 'true');
    expect(current).toHaveLength(1);
    expect(current[0].getAttribute('href')).toContain(`lang=${locale}`);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('img', { name: c.portraitAlt })).toBeInTheDocument();
    // textContent, not getByText: FR copy holds no-break spaces that the default normalizer rewrites.
    for (const text of [c.role, c.statement, c.chips.languages, c.chips.work, c.offer.eyebrow, c.offer.noSite]) {
      expect(container.textContent).toContain(text);
    }
    expect(screen.getByRole('heading', { level: 2, name: c.offer.title })).toBeInTheDocument();

    const save = screen.getByRole('link', { name: c.saveContact });
    expect(save).toHaveAttribute('href', `/vcard/mauricio-bayuelo-${locale}.vcf`);
    expect(save).not.toHaveAttribute('download');
    expect(screen.getByRole('link', { name: c.offer.cta })).toHaveAttribute('href', '#ideas');
    expect(screen.getByRole('button', { name: c.bookCall })).toBeInTheDocument();

    // Fragment tokens must not match an element (spec §5.7); every image is next/image (AC-A3, DOM part).
    expect(container.querySelector('#saved, #ideas')).toBeNull();
    container.querySelectorAll('img').forEach((img) => expect(img).toHaveAttribute('data-nimg'));
  });
});

describe('Carte page (step 5 skeleton)', () => {
  beforeEach(() => {
    vi.mocked(getCarteData).mockReset();
    vi.mocked(usePathname).mockReturnValue('/carte');
  });

  it.each(['en', 'fr', 'es'] as const)('%s: one H1, services, linked work cards', async (locale) => {
    vi.mocked(getCarteData).mockResolvedValueOnce(DATA);
    const t = getDictionary(locale);
    await renderPage(locale);
    expect(vi.mocked(getCarteData)).toHaveBeenCalledWith(locale);
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent('Mauricio Bayuelo');
    expect(screen.getByRole('heading', { level: 2, name: t.carte.services.heading })).toBeInTheDocument();
    expect(screen.getByText('Line B')).toBeInTheDocument();

    const list = screen.getByRole('list', { name: t.carte.work.listLabel });
    const prefix = locale === 'en' ? '' : `/${locale}`;
    const dangel = screen.getByRole('link', { name: /Dangel Wellness/ });
    expect(dangel).toHaveAttribute('href', `${prefix}/projects/fashion-company-ecommerce`);
    expect(dangel).toHaveTextContent(t.carte.work.lines.dangel);
    expect(list).toContainElement(dangel);
  });

  it('a project without a line shows its title only', async () => {
    vi.mocked(getCarteData).mockResolvedValueOnce(DATA);
    await renderPage('en');
    const link = screen.getByRole('link', { name: 'New project' });
    expect(link.querySelectorAll('p')).toHaveLength(0);
  });

  it('empty data: WHAT I DO and WORK hidden, first screen still rendered', async () => {
    vi.mocked(getCarteData).mockResolvedValueOnce({ projects: [], services: [] });
    const c = getDictionary('fr').carte;
    await renderPage('fr');
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: c.offer.title })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: c.services.heading })).toBeNull();
    expect(screen.queryByRole('heading', { level: 2, name: c.work.heading })).toBeNull();
    expect(screen.queryByRole('list', { name: c.work.listLabel })).toBeNull();
  });

  it.each(['en', 'fr', 'es'] as const)('%s: metadata = carte.meta + noindex, follow (no CMS call)', async (locale) => {
    const { title, description } = getDictionary(locale).carte.meta;
    const meta = await generateMetadata({ params: Promise.resolve({ locale }) });
    expect(meta.title).toBe(title);
    expect(meta.description).toBe(description);
    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.openGraph).toMatchObject({ title, description });
    expect(getCarteData).not.toHaveBeenCalled();
  });
});
