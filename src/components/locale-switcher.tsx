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
    <ul aria-label={t("label")} className="flex items-center gap-[1.5ch]">
      {routing.locales.map((locale) => (
        <li key={locale}>
          <Link
            // The current params always match the current pathname.
            href={{ pathname, params } as never}
            locale={locale}
            lang={locale}
            hrefLang={locale}
            aria-current={locale === current ? "true" : undefined}
            className="nav-link aria-[current=true]:decoration-current"
          >
            {locale.toUpperCase()}
            {/* Spoken as "ES Español": the name keeps the visible text (WCAG 2.5.3). */}
            <span className="sr-only"> {t(locale)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
