'use client';
import React from 'react';
import { usePathname } from 'next/navigation';
import { splitLocalePath } from '@/i18n/paths';
import { isCartePath } from '@/i18n/routing';

/**
 * Renders the site chrome (Header / Footer) except on the carte page, which has its own minimal top bar and footer
 * (spec docs/specs/carte-page.md §5.3, D-1). usePathname may be '/carte' or the internal '/en/carte':
 * splitLocalePath gives '/carte' for both, so SSR and the client agree (no flash).
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  if (isCartePath(splitLocalePath(pathname).path)) return null;
  return <>{children}</>;
}

export default SiteChrome;
