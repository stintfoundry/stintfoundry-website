import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CartButton } from "./cart/cart-button";
import { HomeLogo } from "./home-logo";
import { PreviewOnly } from "./preview-only";

/**
 * Menu bar at the top, above the top crosshairs. The menu sits centred in
 * columns 5 to 8; on inner pages the checker in column 2 links home (the home
 * page shows it in its body instead). Solid, so content scrolls away under it.
 */
export async function Header() {
  const t = await getTranslations("Navigation");

  return (
    <header
      // Stays in place during page transitions (see globals.css).
      style={{ viewTransitionName: "site-header" }}
      className="site-header sticky top-0 z-30 bg-canvas px-(--inset)"
    >
      <div className="flex h-(--bar) items-center justify-between gap-x-(--g) md:grid md:grid-cols-12">
        <HomeLogo />
        <nav
          aria-label={t("mainNavigation")}
          className="contents md:col-span-4 md:col-start-5 md:grid md:grid-cols-subgrid"
        >
          {/* Hidden in waitlist mode (lib/site-lock.ts). */}
          <PreviewOnly>
            <Link href="/shop" className="whitespace-nowrap nav-link md:justify-self-center">
              {t("shop")}
            </Link>
            <Link href="/about" className="whitespace-nowrap nav-link md:justify-self-center">
              {t("about")}
            </Link>
            <Link href="/contact" className="whitespace-nowrap nav-link md:justify-self-center">
              {t("contact")}
            </Link>
            <CartButton className="md:justify-self-center" />
          </PreviewOnly>
        </nav>
      </div>
    </header>
  );
}
