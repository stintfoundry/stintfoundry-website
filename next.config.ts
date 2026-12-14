import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/*
 * Content-Security-Policy: everything from our own origin (Vercel Analytics
 * included, it's served under /_vercel; PostHog too, through /ingest), Shopify's image CDN, nothing framing
 * us. 'unsafe-inline' is needed for the inline scripts and styles Next.js
 * writes into statically rendered pages (a nonce would make every page
 * dynamic). Left off in development (hot reload needs eval) and on Vercel
 * preview deployments (the Vercel toolbar loads from vercel.live).
 */
const csp = [
  "default-src 'self'",
  // Cloudflare Turnstile on the notify form (lib/turnstile.ts).
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.shopify.com",
  "font-src 'self'",
  "connect-src 'self'",
  // PostHog's session recording compresses in a worker.
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");
const enforceCsp = process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(enforceCsp ? [{ key: "Content-Security-Policy", value: csp }] : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // PostHog's API paths end in a slash; don't redirect them (rewrites below).
  skipTrailingSlashRedirect: true,
  images: {
    // AVIF first: noticeably smaller than WebP for photos.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Shopify product images
      { protocol: "https", hostname: "cdn.shopify.com" },
    ],
  },
  // PostHog (lib/analytics.ts) through our own domain, to its EU cloud.
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://eu-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://eu-assets.i.posthog.com/array/:path*",
      },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
