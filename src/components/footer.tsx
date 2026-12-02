import { getTranslations } from "next-intl/server";
import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { currentYear } from "@/lib/year";
import { Wordmark } from "./brand";
import { Container } from "./container";
import { LocaleSwitcher } from "./locale-switcher";
import { NewsletterForm } from "./newsletter-form";

type Href = ComponentProps<typeof Link>["href"];

function Column({ title, links }: { title: string; links: { href: Href; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-5 font-semibold">{title}</h2>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="transition-opacity duration-150 ease-out hover:opacity-60"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Newsletter first, then help, legal and brand links, then the oversized wordmark. */
export async function Footer() {
  const [nav, footer, legal, year] = await Promise.all([
    getTranslations("Navigation"),
    getTranslations("Footer"),
    getTranslations("Legal"),
    currentYear(),
  ]);

  return (
    <footer className="mt-40 border-t border-line md:mt-56">
      <Container className="grid gap-14 py-16 md:grid-cols-12 md:gap-6 md:py-24">
        <section className="md:col-span-5">
          <h2 className="mb-2 text-[clamp(1rem,1.4vw,1.25rem)] font-semibold">
            {footer("newsletterTitle")}
          </h2>
          <p className="mb-6 max-w-sm">{footer("newsletterText")}</p>
          <NewsletterForm />
        </section>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-6 md:col-start-7">
          <Column
            title={footer("help")}
            links={[
              { href: "/faq", label: nav("faq") },
              { href: "/shipping", label: nav("shipping") },
              { href: "/size-guide", label: nav("sizeGuide") },
              { href: "/contact", label: nav("contact") },
            ]}
          />
          <Column
            title={footer("legal")}
            links={[
              { href: "/legal/notice", label: legal("notice") },
              { href: "/legal/privacy", label: legal("privacy") },
              { href: "/legal/cookies", label: legal("cookies") },
              { href: "/legal/terms", label: legal("terms") },
              { href: "/legal/returns", label: legal("returns") },
            ]}
          />
          <Column
            title={footer("brand")}
            links={[
              { href: "/shop", label: nav("shop") },
              { href: "/about", label: nav("about") },
            ]}
          />
        </div>
      </Container>

      <Container className="flex items-center justify-between gap-4 pb-6 text-meta">
        <p>
          © {year} Stint Foundry. {footer("rights")}
        </p>
        <LocaleSwitcher />
      </Container>

      <Container className="pb-[var(--gutter)]">
        <Wordmark className="h-auto w-full text-ink" />
      </Container>
    </footer>
  );
}
