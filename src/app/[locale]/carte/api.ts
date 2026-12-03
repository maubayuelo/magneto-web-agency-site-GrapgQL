import type { Locale } from '@/i18n/config';
import { getProjects } from '../projects/api';
import { getHomeFeaturedServices } from '@/components/organisms/FeaturedServices/api';
import { CASE_STUDY_KEYS } from '@/utils/page-metadata';
import type { CarteData, CarteProject, CarteService, CarteWorkKey } from './types';

const WORK_COUNT = 3;

export function workLineKey(slug: string): CarteWorkKey | null {
  return Object.prototype.hasOwnProperty.call(CASE_STUDY_KEYS, slug)
    ? CASE_STUDY_KEYS[slug as keyof typeof CASE_STUDY_KEYS]
    : null;
}

/** The home page's first 3 projects (same query, order and media). [] on empty or error — the section hides. */
export async function getCarteProjects(locale: Locale): Promise<CarteProject[]> {
  try {
    const projects = (await getProjects(locale)).slice(0, WORK_COUNT);
    if (projects.length === 0) console.error(`carte: no projects for locale "${locale}"`);
    return projects.map((p) => ({
      slug: p.slug,
      title: p.title,
      image: p.featuredImage?.node ?? null,
      lineKey: workLineKey(p.slug),
    }));
  } catch (error) {
    console.error('carte: failed to load projects', error);
    return [];
  }
}

/** BUILD / FIX / CARE rows with a title. getHomeFeaturedServices already turns errors into []. */
export async function getCarteServices(locale: Locale): Promise<CarteService[]> {
  const { service } = await getHomeFeaturedServices(locale);
  const rows: CarteService[] = [];
  for (const s of service ?? []) {
    const title = s.serviceTitle?.trim();
    if (title) rows.push({ title, tagline: s.serviceTagline?.trim() ?? '' });
  }
  if (rows.length === 0) console.error(`carte: no services for locale "${locale}"`);
  return rows;
}

export async function getCarteData(locale: Locale): Promise<CarteData> {
  const [projects, services] = await Promise.all([getCarteProjects(locale), getCarteServices(locale)]);
  return { projects, services };
}
