import type { Dictionary } from '@/i18n/dictionary';
import type { WpImage } from '@/components/organisms/ProjectsGrid/types';

export type CarteWorkKey = keyof Dictionary['carte']['work']['lines'];

export interface CarteProject {
  slug: string;
  title: string;
  /** EN-original media; its altText is ignored: the card image is decorative, alt="" (spec deviation). */
  image: WpImage | null;
  /** Key into t.carte.work.lines; null → title only (O-2). */
  lineKey: CarteWorkKey | null;
}

export interface CarteService {
  title: string;
  tagline: string;
}

export interface CarteData {
  projects: CarteProject[];
  services: CarteService[];
}
