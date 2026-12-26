import { Helmet } from 'react-helmet-async';

const DEFAULT_SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://sweetix.vercel.app').replace(
  /\/+$/,
  ''
);

export const SITE_CONFIG = {
  siteName: 'SWEETIX',
  siteUrl: DEFAULT_SITE_URL,
  defaultTitle: 'SWEETIX | Luxury Personalized Chocolate Gifts & Custom Hampers',
  defaultDescription:
    'Handcrafted luxury personalized chocolate gift boxes with custom engraving, greeting letters, and insulated pan-India delivery by SWEETIX.',
  defaultOgImage: `${DEFAULT_SITE_URL}/og-preview.jpg?v=2`,
  instagramHandle: '@_sweetixofficial',
  instagramUrl: 'https://www.instagram.com/_sweetixofficial',
  supportEmail: 'sweetix.care@gmail.com',
  language: 'en',
};

export function resolveSiteBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return window.location.origin;
    }
  }
  return SITE_CONFIG.siteUrl;
}

export interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export default function SEO({
  title,
  description = SITE_CONFIG.defaultDescription,
  path = '/',
  image,
  type = 'website',
  noindex = false,
  jsonLd,
}: SEOProps) {
  const baseUrl = resolveSiteBaseUrl();
  const fullTitle = title ? `${title} | ${SITE_CONFIG.siteName}` : SITE_CONFIG.defaultTitle;
  const normalizedPath = path.startsWith('/') || path.startsWith('?') ? path : `/${path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath === '/' ? '/' : normalizedPath}`;
  const resolvedImage = image
    ? image.startsWith('http')
      ? image
      : `${baseUrl}${image.startsWith('/') ? image : `/${image}`}`
    : `${baseUrl}/og-preview.jpg?v=2`;

  const schemaBlocks = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];

  return (
    <Helmet htmlAttributes={{ lang: SITE_CONFIG.language }}>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta
        name="robots"
        content={
          noindex
            ? 'noindex, nofollow'
            : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        }
      />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_CONFIG.siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={resolvedImage} />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={SITE_CONFIG.instagramHandle} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedImage} />

      {/* Structured JSON-LD */}
      {schemaBlocks.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
