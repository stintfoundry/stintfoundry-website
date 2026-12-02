"use client";

import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** Links to the current page in every other locale (localized URLs included). */
export function LocaleSwitcher() {
  const t = useTranslations("LocaleSwitcher");
  const current = useLocale();
  const pathname = usePathname();
  const params = useParams();

  return (
    <ul aria-label={t("label")} className="flex items-center gap-4">
      {routing.locales.map((locale) => (
        <li key={locale}>
          <Link
            // The current params always match the current pathname.
            href={{ pathname, params } as never}
            locale={locale}
            lang={locale}
            hrefLang={locale}
            aria-label={t(locale)}
            aria-current={locale === current ? "true" : undefined}
            className="decoration-1 underline-offset-4 transition-opacity duration-150 ease-out hover:opacity-60 aria-[current=true]:underline"
          >
            {locale.toUpperCase()}
          </Link>
        </li>
      ))}
    </ul>
  );
}
