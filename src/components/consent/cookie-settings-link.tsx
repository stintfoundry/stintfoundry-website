"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { OPTIONAL_CATEGORIES, openCookieSettings } from "@/lib/consent";

/**
 * "Cookies" in the footer: reopens the consent panel to change the choice, or
 * links to the cookie policy while there is nothing to choose.
 */
export function CookieSettingsLink({ className = "" }: { className?: string }) {
  const t = useTranslations("Footer");
  if ((OPTIONAL_CATEGORIES as readonly string[]).length === 0) {
    return (
      <Link href="/legal/cookies" className={`nav-link ${className}`}>
        {t("cookies")}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className={`cursor-pointer nav-link ${className}`}
    >
      {t("cookies")}
    </button>
  );
}
