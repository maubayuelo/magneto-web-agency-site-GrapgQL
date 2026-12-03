/// <reference types="vitest" />
import { fetchWPGraphQL } from '@/utils/wp-graphql';
import { getCarteData, getCarteProjects, getCarteServices, workLineKey } from './api';

vi.mock('@/utils/wp-graphql', () => ({ fetchWPGraphQL: vi.fn() }));

const UP = 'http://magneto-cms-2.local/wp-content/uploads';

const project = (slug: string, title: string, displayOrder: number | null, image?: object) => ({
  id: `id-${slug}`,
  slug,
  title,
  featuredImage: image ? { node: image } : null,
  projectsProjectData: { cardDescription: 'CMS card text', displayOrder, projectData: null },
});

describe('workLineKey', () => {
  it('maps the case-study slugs (Dangel: new and transition slug); anything else → null', () => {
    expect(workLineKey('dangel-wellness')).toBe('dangel');
    expect(workLineKey('fashion-company-ecommerce')).toBe('dangel');
    expect(workLineKey('trepied-trepied-ca')).toBe('trepied');
    expect(workLineKey('shamaniccas-ecommerce')).toBe('shamanicca');
    expect(workLineKey('new-project')).toBeNull();
    expect(workLineKey('toString')).toBeNull();
  });
});

describe('getCarteProjects', () => {
  beforeEach(() => vi.mocked(fetchWPGraphQL).mockReset());
  afterEach(() => vi.restoreAllMocks());

  it('first 3 by displayOrder, locale variables, EN-original image, line key per slug', async () => {
    vi.mocked(fetchWPGraphQL).mockResolvedValueOnce({
      projects: {
        nodes: [
          project('new-project', 'New', 30),
          project('trepied-trepied-ca', 'Trépied', 40),
          project('shamaniccas-ecommerce', 'Shamanicca', 20),
          project('fashion-company-ecommerce', 'Dangel', 10, {
            sourceUrl: `${UP}/fr.png`, altText: 'FR alt', mediaDetails: { sizes: [] }, databaseId: 1, languageCode: 'fr',
            translations: [{ languageCode: 'en', sourceUrl: `${UP}/en.png`, altText: 'EN alt', mediaDetails: { sizes: [] } }],
          }),
        ],
      },
    });
    const projects = await getCarteProjects('fr');
    expect(vi.mocked(fetchWPGraphQL).mock.calls[0][1]).toEqual({ language: 'fr', mediaOriginal: true });
    expect(projects.map((p) => [p.slug, p.lineKey])).toEqual([
      ['fashion-company-ecommerce', 'dangel'],
      ['shamaniccas-ecommerce', 'shamanicca'],
      ['new-project', null],
    ]);
    expect(projects[0].image?.sourceUrl).toBe(`${UP}/en.png`);
    expect(projects[1].image).toBeNull();
    expect(projects[0]).not.toHaveProperty('description');
  });

  it('empty → [] and console.error', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(fetchWPGraphQL).mockResolvedValueOnce({ projects: { nodes: [] } });
    await expect(getCarteProjects('es')).resolves.toEqual([]);
    expect(err).toHaveBeenCalled();
  });

  it('CMS error → [] and console.error (never throws)', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(fetchWPGraphQL).mockRejectedValueOnce(new Error('down'));
    await expect(getCarteProjects('en')).resolves.toEqual([]);
    expect(err).toHaveBeenCalled();
  });
});

describe('getCarteServices', () => {
  beforeEach(() => vi.mocked(fetchWPGraphQL).mockReset());
  afterEach(() => vi.restoreAllMocks());

  it('keeps rows with a title; null tagline → empty string; locale variables', async () => {
    vi.mocked(fetchWPGraphQL).mockResolvedValueOnce({
      pages: { nodes: [{ homeFeaturedServices: { title: 'x', service: [
        { serviceTitle: ' BUILD ', serviceTagline: ' Line B ' },
        { serviceTitle: '', serviceTagline: 'orphan' },
        { serviceTitle: null, serviceTagline: 'orphan' },
        { serviceTitle: 'CARE', serviceTagline: null },
      ] } }] },
    });
    await expect(getCarteServices('es')).resolves.toEqual([
      { title: 'BUILD', tagline: 'Line B' },
      { title: 'CARE', tagline: '' },
    ]);
    expect(vi.mocked(fetchWPGraphQL).mock.calls[0][1]).toMatchObject({ language: 'es' });
  });

  it('CMS error → [] and console.error', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(fetchWPGraphQL).mockRejectedValueOnce(new Error('down'));
    await expect(getCarteServices('fr')).resolves.toEqual([]);
    expect(err).toHaveBeenCalled();
  });
});

describe('getCarteData', () => {
  beforeEach(() => vi.mocked(fetchWPGraphQL).mockReset());
  afterEach(() => vi.restoreAllMocks());

  it('both loaders failing still resolves with empty lists', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(fetchWPGraphQL).mockRejectedValue(new Error('down'));
    await expect(getCarteData('en')).resolves.toEqual({ projects: [], services: [] });
  });
});
