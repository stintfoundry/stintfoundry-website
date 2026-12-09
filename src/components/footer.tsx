import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { INSTAGRAM_URL, SITE_REVISION } from "@/lib/store-config";
import { CookieSettingsLink } from "./consent/cookie-settings-link";
import { LocaleSwitcher } from "./locale-switcher";

/**
 * Bar at the very bottom, below the bottom crosshairs: language in column 2,
 * the site revision in column 5, Instagram in column 8 and cookie settings,
 * legal and privacy in columns 9 to 11. On phones the links share the bar
 * evenly (no revision). Sticky, like the menu bar: always on screen, with
 * longer pages scrolling under it.
 */
export async function Footer() {
  const t = await getTranslations("Footer");

  return (
    <footer
      // Stays in place during page transitions (see globals.css).
      style={{ viewTransitionName: "site-footer" }}
      className="site-footer sticky bottom-0 z-30 flex h-(--bar) items-center justify-between gap-x-(--g) bg-canvas px-(--inset) md:grid md:grid-cols-12"
    >
      <div className="md:col-start-2">
        <LocaleSwitcher />
      </div>
      <p className="hidden md:col-span-2 md:col-start-5 md:block">{SITE_REVISION}</p>
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="nav-link md:col-start-8 md:justify-self-center"
      >
        Instagram
      </a>
      <CookieSettingsLink className="md:col-start-9 md:justify-self-center" />
      <Link href="/legal/notice" className="nav-link md:col-start-10 md:justify-self-center">
        {t("legal")}
      </Link>
      <Link href="/legal/privacy" className="nav-link md:col-start-11 md:justify-self-center">
        {t("privacy")}
      </Link>
    </footer>
  );
}
