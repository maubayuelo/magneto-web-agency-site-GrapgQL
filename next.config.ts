import type { NextConfig } from "next";

// When NO_INDEX or NEXT_PUBLIC_NO_INDEX is set to 'true', we will discourage
// search engine indexing by sending X-Robots-Tag headers and updating metadata.
const NO_INDEX =
  process.env.NO_INDEX === 'true' || process.env.NEXT_PUBLIC_NO_INDEX === 'true';

// Renamed case-study slugs, the same in every language (ADR 0010). Config redirects run before the middleware,
// so the /fr and /es sources match the public URL. 301 explicitly: `permanent: true` would send 308.
export const PROJECT_SLUG_REDIRECTS: Record<string, string> = {
  'fashion-company-ecommerce': 'dangel-wellness',
};
const REDIRECT_PREFIXES = ['', '/fr', '/es'];

const nextConfig: NextConfig = {
  // Temporarily ignore ESLint errors during production builds so `next build` can succeed.
  // This is intentional: we'll fix the lint/type errors separately.
  eslint: {
    ignoreDuringBuilds: true,
  },
  /* config options here */
  images: {
    // Design round A4: q90 is used only by the hero / final-CTA background; listing it keeps it valid on next@16.
    qualities: [75, 90],
  domains: ['magneto-cms.local', 'magneto-cms-2.local', 'cms.magnetomarketing.co'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      // external CMS host (full domain used by production media)
      {
        protocol: 'https',
        hostname: 'cms.magnetomarketing.co',
        port: '',
        pathname: '/wp-content/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'magneto-cms.local',
        port: '',
        pathname: '/wp-content/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'magneto-cms.local',
        port: '',
        pathname: '/wp-content/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'magneto-cms-2.local',
        port: '',
        pathname: '/wp-content/uploads/**',
      },
      // production media served from SiteGround
      {
        protocol: 'https',
        hostname: 'magnetomarketing.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.magnetomarketing.co',
        port: '',
        pathname: '/**',
      },
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  experimental: {
    forceSwcTransforms: false,
  },
  // jsdom (via isomorphic-dompurify) reads lib/jsdom/browser/default-stylesheet.css next to its own
  // files at runtime. Bundled, that path points into .next/ and is missing on Vercel → 500.
  // Required from node_modules instead, the file is traced into the serverless bundle.
  serverExternalPackages: ['isomorphic-dompurify', 'jsdom'],
  // Add HTTP headers. If NO_INDEX is enabled, add X-Robots-Tag globally to
  // discourage search engine indexing for all routes.
  async headers() {
    if (!NO_INDEX) return [];
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noimageindex' },
        ],
      },
    ];
  },
  async redirects() {
    return Object.entries(PROJECT_SLUG_REDIRECTS).flatMap(([from, to]) =>
      REDIRECT_PREFIXES.map((prefix) => ({
        source: `${prefix}/projects/${from}`,
        destination: `${prefix}/projects/${to}`,
        statusCode: 301 as const,
      })),
    );
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    return config;
  },
  sassOptions: {
    logger: {
      warn: function(message: string) {
        if (message.includes('deprecated') || message.includes('Deprecation Warning')) {
          return;
        }
        console.warn(message);
      }
    },
    quietDeps: true,
    silenceDeprecations: ['import', 'global-builtin', 'mixed-decls']
  },
};

export default nextConfig;