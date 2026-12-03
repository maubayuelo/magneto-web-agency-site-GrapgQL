// Root layout (fonts, global styles, SEO defaults)
// src/app/[locale]/layout.tsx

// Root layout: this file defines the top-level HTML structure and metadata for the app.
// Beginners: Next.js (app router) uses this component to wrap every page. Put global
// css imports, site header/footer, and shared markup here. Server-side code can run
// in this file (it is an async server component), which is why `generateMetadata`
// performs a GraphQL fetch to retrieve site metadata at build/time.
import '@/main.scss'; // Import global styles at the root (use alias for consistency)
import type { Metadata } from 'next';
import { Header } from '@/components/organisms';
import FooterLoader from '@/components/organisms/Footer/FooterLoader';
import SiteChrome from '@/components/organisms/SiteChrome';
import EmailCollectorProvider from '@/components/organisms/EmailCollectorProvider';
import ConsentProvider from '@/components/organisms/ConsentBanner';
import { SITE_URL, siteName, defaultOgImage, buildCanonical } from '@/utils/seo';
import { devConsoleError } from '@/utils/dev-console';
import { fetchWPGraphQL } from '@/utils/wp-graphql';
import { GET_SITE_METADATA } from '@/data/site';
import { DEFAULT_LOCALE, HTML_LANG, getEnabledLocales, isLocale } from '@/i18n/config';
import { assertLocalesReady, getDictionary } from '@/i18n/dictionary';
import { I18nProvider } from '@/i18n/I18nProvider';
import { LanguageSwitcher } from '@/components/molecules';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const t = getDictionary(isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE);
  const FALLBACK_TITLE = t.meta.site.fallbackTitle;
  const FALLBACK_DESCRIPTION = t.meta.site.fallbackDescription;
  try {
    const isProd = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
    const NO_INDEX =
      process.env.NEXT_PUBLIC_NO_INDEX === 'true' || process.env.NO_INDEX === 'true';
    // Fetch site-level metadata from WordPress using a GraphQL query.
    // This runs on the server during build or at request-time depending on Next's settings.
    const data = await fetchWPGraphQL(GET_SITE_METADATA);
    const settings = data?.generalSettings || {};
    const siteTitle = settings.title || FALLBACK_TITLE;
    const siteDescription = settings.description || FALLBACK_DESCRIPTION;
    const siteUrl = settings.url || SITE_URL;

    return {
      metadataBase: new URL(siteUrl),
      title: siteTitle,
      description: siteDescription,
      applicationName: siteName,
      icons: {
        icon: [
          { url: '/assets/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
          { url: '/assets/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
          { url: '/assets/favicon/favicon.ico', sizes: 'any' }
        ],
        apple: [
          { url: '/assets/favicon/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }
        ],
        other: isProd
          ? [
              {
                rel: 'manifest',
                url: '/assets/favicon/site.webmanifest',
              },
            ]
          : []
      },
      openGraph: {
        title: siteTitle,
        description: siteDescription,
        url: buildCanonical('/'),
        siteName: siteName,
        images: [defaultOgImage],
        locale: 'en_US',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: siteTitle,
        description: siteDescription,
        images: [defaultOgImage],
      },
      robots: NO_INDEX
        ? {
            index: false,
            follow: false,
            googleBot: {
              index: false,
              follow: false,
              'max-video-preview': -1,
              'max-image-preview': 'large',
              'max-snippet': -1,
            },
          }
        : {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              'max-video-preview': -1,
              'max-image-preview': 'large',
              'max-snippet': -1,
            },
          },
    };
  } catch (e) {
  // If fetching fails, log the error and return a safe fallback set of metadata.
  // Use devConsoleError to provide richer context in development.
  devConsoleError('Failed to fetch site metadata, using fallback', e);
    return {
      metadataBase: new URL(SITE_URL),
      title: FALLBACK_TITLE,
      description: FALLBACK_DESCRIPTION,
      openGraph: {
        title: FALLBACK_TITLE,
        description: FALLBACK_DESCRIPTION,
        url: SITE_URL,
        siteName: siteName,
        images: [defaultOgImage],
        locale: 'en_US',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: FALLBACK_TITLE,
        description: FALLBACK_DESCRIPTION,
        images: [defaultOgImage],
      },
    };
  }
}

// One prerender per enabled locale. dynamicParams is deliberately not set: it would cascade to
// projects/[slug]. The middleware decides which locales are reachable.
export function generateStaticParams() {
  // Readiness guard (ADR 0005): Next calls this once during `next build`, which is the only step Vercel runs.
  // Fails the build if an enabled locale still has [FR TODO]/[ES TODO] dictionary values. `next dev` is unaffected.
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    assertLocalesReady(getEnabledLocales(), { allowUntranslated: process.env.ALLOW_UNTRANSLATED_LOCALES === '1' });
  }
  return getEnabledLocales().map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const enabledLocales = getEnabledLocales();
  const t = getDictionary(locale);

  return (
    <html
      lang={HTML_LANG[locale]}
      {...({ 'data-lt-installed': 'true', suppressHydrationWarning: true } as any)}
    >
      <body>
        {/* Design round A1: first focusable element; jumps past the header to <main>. */}
        <a className="skip-link" href="#main-content">{t.common.skipToContent}</a>
        {/* Only this locale's dictionary reaches the client (ADR 0005). Renders no DOM. */}
        <I18nProvider locale={locale} dictionary={t}>
        {/* Phase 5f: consent banner (client-only, before the page in DOM order); nothing without NEXT_PUBLIC_GA_ID. */}
        <ConsentProvider>
        {/* Header: site navigation and branding. This is a shared component used across pages. */}
        <EmailCollectorProvider>
          {/* Carte page (/carte, /fr/carte, /es/carte) has its own top bar and footer (carte spec §5.3). */}
          <SiteChrome>
            <Header
              className="header"
              logo="/assets/images/logo-magneto.svg"
              switcher={
                enabledLocales.length > 1 ? (
                  <LanguageSwitcher locales={enabledLocales} currentLocale={locale} label={t.header.languageSwitcher} />
                ) : undefined
              }
            />
          </SiteChrome>

          {/* The only <main> (design round A1): each route's content, including its final CTA. */}
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>

          {/* Footer on every route. The final CTA is rendered by each route page (ADR 0006, decision 3); the lead
              magnet is not rendered until its guide is rebuilt (Phase 5a, Part 2 item 2). */}
          <SiteChrome>
            <FooterLoader locale={locale} />
          </SiteChrome>
        </EmailCollectorProvider>
        </ConsentProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
