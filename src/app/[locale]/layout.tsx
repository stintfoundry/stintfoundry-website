import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { CartProvider } from "@/components/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Analytics } from "@vercel/analytics/next";
import { CookieBanner } from "@/components/consent/cookie-banner";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { BackTransition } from "@/components/back-transition";
import { POPSTATE_FIRST } from "@/lib/popstate-first";
import { SiteFrame } from "@/components/site-frame";
import { routing, type Locale } from "@/i18n/routing";
import { allowIndexing, pageOpenGraph, siteUrl } from "@/lib/seo";
import { overusedGrotesk } from "../fonts";
import "../globals.css";
import { PostHogConsent } from "@/components/posthog-consent";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootLocale()) as Locale;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("siteName"), template: `%s | ${t("siteName")}` },
    description: t("description"),
    applicationName: t("siteName"),
    robots: allowIndexing ? undefined : { index: false, follow: false },
    openGraph: pageOpenGraph(locale, t("siteName"), t("description")),
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  const t = await getTranslations({ locale: locale as Locale, namespace: "Navigation" });

  return (
    // The home intro marks <html> (data-intro) before hydration.
    <html lang={locale} className={overusedGrotesk.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: POPSTATE_FIRST }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <NextIntlClientProvider>
          <CartProvider>
            <a
              href="#content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas"
            >
              {t("skipToContent")}
            </a>
            <Header />
            <main id="content" className="flex-1">
              {children}
            </main>
            <Footer />
            <SiteFrame />
            {/* Film grain over everything (experiment, globals.css "Noise"). */}
            <div
              aria-hidden="true"
              className="site-noise"
              style={{ viewTransitionName: "site-noise" }}
            />
            <BackTransition />
            <CartDrawer checkoutEnabled={process.env.COMMERCE_PROVIDER === "shopify"} />
            <CookieBanner />
            {/* Cookieless visit counts (Vercel Web Analytics), so no consent needed. */}
            <Analytics />
            {/* Usage analytics (PostHog), only after consent (lib/analytics.ts). */}
            <PostHogConsent />
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
