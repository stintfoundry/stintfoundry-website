"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

type NavigationWindow = { navigation?: { canGoBack?: boolean } };

/**
 * "← Back", top left on the shop and product pages. When the visitor came from
 * inside the site it goes back in history, so it plays the reverse page
 * transition and returns to the same scroll (components/back-transition.tsx);
 * opened straight from a link or a new tab, it goes to `fallback` instead.
 */
export function BackLink({
  fallback,
  className = "",
}: {
  fallback: "/" | "/shop";
  className?: string;
}) {
  const t = useTranslations("Product");

  return (
    <Link
      href={fallback}
      className={`inline-flex items-center gap-1.5 body-link ${className}`}
      onClick={(event) => {
        const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        if (modified || event.button !== 0) return;
        if ((window as NavigationWindow).navigation?.canGoBack) {
          event.preventDefault();
          history.back();
        }
      }}
    >
      <svg
        aria-hidden="true"
        width="9"
        height="7"
        viewBox="0 0 9 7"
        fill="none"
        className="shrink-0"
      >
        <path d="M8.5 3.5H1M3.75 0.75L1 3.5L3.75 6.25" stroke="currentColor" />
      </svg>
      {t("back")}
    </Link>
  );
}
