/// <reference types="vitest" />
import React from 'react';
import { render, screen } from '@testing-library/react';
import CartePage, { generateMetadata } from './page';
import { getCarteData } from './api';
import { getDictionary } from '@/i18n/dictionary';
import type { CarteData } from './types';

vi.mock('./api', () => ({ getCarteData: vi.fn() }));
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

describe('Carte page (step 5 skeleton)', () => {
  beforeEach(() => vi.mocked(getCarteData).mockReset());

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

  it('empty data: both sections hidden, H1 still rendered', async () => {
    vi.mocked(getCarteData).mockResolvedValueOnce({ projects: [], services: [] });
    await renderPage('fr');
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0);
    expect(screen.queryByRole('list')).toBeNull();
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
