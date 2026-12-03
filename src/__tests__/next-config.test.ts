import { describe, it, expect } from 'vitest';
import nextConfig from '../../next.config';

describe('next.config redirects (ADR 0010)', () => {
  it('301s the old Dangel case URL to the new slug in EN, FR and ES, and nothing else', async () => {
    const rules = await nextConfig.redirects!();
    expect(rules).toEqual([
      { source: '/projects/fashion-company-ecommerce', destination: '/projects/dangel-wellness', statusCode: 301 },
      { source: '/fr/projects/fashion-company-ecommerce', destination: '/fr/projects/dangel-wellness', statusCode: 301 },
      { source: '/es/projects/fashion-company-ecommerce', destination: '/es/projects/dangel-wellness', statusCode: 301 },
    ]);
    expect(rules.some((r) => 'permanent' in r)).toBe(false);
    expect(rules.some((r) => r.source.startsWith('/en/'))).toBe(false);
  });
});
