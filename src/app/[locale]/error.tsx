"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { PageIntro } from "@/components/grid";
import { Link } from "@/i18n/navigation";

/**
 * A page that fails to render (e.g. Shopify down while loading the shop) shows
 * this inside the normal header and footer, with a retry and a way home,
 * instead of falling through to the bare global error. The error itself is
 * already reported by PostHog's exception autocapture when there is consent.
 */
export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("Error");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageIntro
      title={t("title")}
      text={t("description")}
      aside={
        <span className="flex flex-wrap gap-x-4">
          <button type="button" onClick={reset} className="cursor-pointer body-link">
            {t("retry")}
          </button>
          <Link href="/" className="body-link">
            {t("back")}
          </Link>
        </span>
      }
    />
  );
}
