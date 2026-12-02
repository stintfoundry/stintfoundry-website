import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Wordmark } from "./brand";
import { Container } from "./container";
import { HeaderFrame } from "./header-frame";
import { LocaleSwitcher } from "./locale-switcher";

const navLink = "transition-opacity duration-150 ease-out hover:opacity-60";

/** Wordmark left, menu centered, language right. */
export async function Header() {
  const t = await getTranslations("Navigation");

  return (
    <HeaderFrame>
      <Container className="grid h-(--header-height) grid-cols-[1fr_auto_1fr] items-center gap-4">
        <Link href="/" aria-label="Stint Foundry" className={`justify-self-start ${navLink}`}>
          <Wordmark className="h-auto w-[4.25rem] sm:w-[4.75rem]" />
        </Link>

        <nav aria-label={t("mainNavigation")}>
          <ul className="flex items-center gap-5 sm:gap-7">
            <li>
              <Link href="/shop" className={navLink}>
                {t("shop")}
              </Link>
            </li>
            {/* On small screens "About" lives in the footer only. */}
            <li className="hidden sm:block">
              <Link href="/about" className={navLink}>
                {t("about")}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex justify-end">
          <LocaleSwitcher />
        </div>
      </Container>
    </HeaderFrame>
  );
}
