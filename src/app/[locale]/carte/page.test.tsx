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
    {
      slug: 'fashion-company-ecommerce',
      title: 'Dangel Wellness',
      // CMS altText set on purpose: the card image must still render alt="".
      image: {
        sourceUrl: 'http://magneto-cms-2.local/wp-content/uploads/dangel.png',
        altText: 'CMS alt',
        mediaDetails: { sizes: [{ sourceUrl: 'http://magneto-cms-2.local/wp-content/uploads/dangel-800x500.png', width: 800, height: 500 }] },
      },
      lineKey: 'dangel',
    },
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
    expect(container.querySelector('.carte__book')).toHaveAccessibleName(c.bookCall);

    // Fragment tokens must not match an element (spec §5.7); every image is next/image (AC-A3, DOM part).
    expect(container.querySelector('#saved, #ideas')).toBeNull();
    container.querySelectorAll('img').forEach((img) => expect(img).toHaveAttribute('data-nimg'));
  });
});

describe('Carte page: below the fold (WHAT I DO, WORK, closing card, footer)', () => {
  beforeEach(() => {
    vi.mocked(getCarteData).mockReset().mockResolvedValue(DATA);
    vi.stubEnv('ENABLED_LOCALES', 'en,fr,es');
    vi.stubEnv('NEXT_PUBLIC_GA_ID', '');
  });
  afterEach(() => vi.unstubAllEnvs());

  it.each(['en', 'fr', 'es'] as const)('%s: services, work cards, closing card, footer', async (locale) => {
    vi.mocked(usePathname).mockReturnValue(PATHNAME[locale]);
    const t = getDictionary(locale);
    const c = t.carte;
    const prefix = locale === 'en' ? '' : `/${locale}`;
    const { container } = await renderPage(locale);

    // WHAT I DO: one card per service; an empty tagline renders no <p>.
    const services = screen.getByRole('heading', { level: 2, name: c.services.heading }).closest('section')!;
    const cards = within(services).getAllByRole('listitem');
    expect(cards.map((li) => within(li).getByRole('heading', { level: 3 }).textContent)).toEqual(['BUILD', 'CARE']);
    expect(cards[0]).toHaveTextContent('Line B');
    expect(cards[1].querySelector('p')).toBeNull();

    // WORK: labelled list, one link per item, decorative image, swipe hint hidden, see-all link.
    const list = screen.getByRole('list', { name: c.work.listLabel });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    items.forEach((li) => expect(li.querySelectorAll('a')).toHaveLength(1));
    expect(items.map((li) => li.querySelector('a')!.getAttribute('href'))).toEqual([
      `${prefix}/projects/fashion-company-ecommerce`,
      `${prefix}/projects/new-project`,
    ]);
    const img = items[0].querySelector('img')!;
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('data-nimg');
    expect(container.innerHTML).not.toContain('CMS alt');
    expect(container.textContent).not.toContain(c.work.imageAlt.replace('{title}', 'Dangel Wellness'));
    // The link is named by its visible text only (title + line).
    expect(screen.getByRole('link', { name: `Dangel Wellness ${c.work.lines.dangel}` })).toBe(items[0].querySelector('a'));
    expect(container.querySelector('.carte__swipe')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('link', { name: c.work.seeAll })).toHaveAttribute('href', `${prefix}/projects`);

    // Closing card.
    const closing = screen.getByRole('heading', { level: 2, name: c.closing.title }).closest('section')!;
    expect(closing).toHaveTextContent(c.closing.body);
    const rows = within(closing).getAllByRole('link');
    expect(rows.map((a) => a.getAttribute('href'))).toEqual([
      'mailto:contact@magnetomarketing.co',
      'sms:+15144154887',
      'https://www.linkedin.com/in/maubayuelo/',
      `/vcard/mauricio-bayuelo-${locale}.vcf`,
    ]);
    expect(rows[1]).toHaveTextContent(c.closing.phoneDisplay);
    expect(rows[1]).toHaveTextContent(c.closing.phoneAction);
    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
    // LinkedIn row (copy v1.5): constant URL, always rendered, new tab; visible "LinkedIn" inside the accessible name.
    const linkedin = screen.getByRole('link', { name: c.closing.linkedinName });
    expect(linkedin).toBe(rows[2]);
    expect(linkedin).toHaveTextContent(c.closing.linkedinLabel);
    expect(c.closing.linkedinName).toContain(c.closing.linkedinLabel);
    expect(linkedin).toHaveAttribute('target', '_blank');
    expect(linkedin).toHaveAttribute('rel', 'noopener noreferrer');

    // Hero chip 2 links to the WORK section (copy v1.3).
    const chipLink = screen.getByRole('link', { name: c.chips.work });
    expect(chipLink).toHaveAttribute('href', '#work');
    expect(chipLink.closest('ul')).toHaveClass('carte__chips');
    expect(container.querySelector('#work')).toBe(list.closest('section'));
    expect(rows[3]).not.toHaveAttribute('download');
    expect(screen.getAllByRole('button', { name: c.bookCall })).toHaveLength(2);

    // Footer: no Privacy choices without GA.
    const footer = container.querySelector('.carte__footer')!;
    expect(footer).toHaveTextContent(c.footer.copyright);
    expect(within(footer as HTMLElement).getByRole('link', { name: t.common.privacyPolicy }))
      .toHaveAttribute('href', `${prefix}/privacy-policy`);
    expect(within(footer as HTMLElement).queryByRole('button')).toBeNull();

    // Heading levels never skip (h1 → h2 → h3).
    const levels = [...container.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]));
    levels.forEach((level, i) => expect(level - (levels[i - 1] ?? 0)).toBeLessThanOrEqual(1));
  });

  it('footer shows Privacy choices when GA is configured', async () => {
    vi.stubEnv('NEXT_PUBLIC_GA_ID', 'G-TEST123');
    vi.mocked(usePathname).mockReturnValue('/carte');
    const t = getDictionary('en');
    const { container } = await renderPage('en');
    const footer = container.querySelector('.carte__footer') as HTMLElement;
    expect(within(footer).getByRole('button', { name: t.consent.privacyChoices })).toBeInTheDocument();
  });

  it('a project without an image keeps the card size with a decorative placeholder', async () => {
    vi.mocked(usePathname).mockReturnValue('/carte');
    const { container } = await renderPage('en');
    const placeholder = container.querySelectorAll('.carte__work-item')[1].querySelector('.carte__work-image--empty');
    expect(placeholder).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Carte page: data states and metadata', () => {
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
