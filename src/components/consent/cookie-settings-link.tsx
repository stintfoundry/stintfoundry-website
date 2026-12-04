"use client";

import { useTranslations } from "next-intl";
import { openCookieSettings } from "@/lib/consent";

/** "Cookies" in the footer: reopens the consent panel to change the choice. */
export function CookieSettingsLink({ className = "" }: { className?: string }) {
  const t = useTranslations("Footer");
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
