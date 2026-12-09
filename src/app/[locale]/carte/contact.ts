/** Shared by the carte page and the vCard (spec §5.4, §5.11). Display formats (phone) are dictionary copy. */
export const CARTE_CONTACT = {
  givenName: 'Mauricio',
  familyName: 'Bayuelo',
  name: 'Mauricio Bayuelo',
  org: 'Magneto',
  email: 'contact@magnetomarketing.co',
  phoneE164: '+15144154887',
  siteUrl: 'https://www.magnetomarketing.co',
  // Same URL as the site footer (CMS footerSocialIcons), kept here so the QR page has no CMS dependency (copy v1.5).
  linkedinUrl: 'https://www.linkedin.com/in/maubayuelo/',
} as const;

/** Same-origin static file built per locale by the vCard route (spec §5.11). Shared by the page and the route. */
export const vcardFileName = (locale: string) => `mauricio-bayuelo-${locale}.vcf`;
export const vcardPath = (locale: string) => `/vcard/${vcardFileName(locale)}`;
