"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LogoMark } from "./brand";

/** Logo mark linking home, in column 2 of the header; left out on the home page itself. */
export function HomeLogo() {
  const t = useTranslations("Navigation");
  if (usePathname() === "/") return null;

  return (
    <Link
      href="/"
      aria-label={t("home")}
      className="transition-opacity duration-150 ease-out hover:opacity-60 md:col-start-2 md:justify-self-start"
    >
      <LogoMark className="h-auto w-9" />
    </Link>
  );
}
