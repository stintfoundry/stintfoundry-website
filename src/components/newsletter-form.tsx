"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";

/**
 * Waitlist signup. Not connected to an email provider yet (Klaviyo or
 * Shopify Email): it validates and tells the visitor the list opens soon.
 */
export function NewsletterForm() {
  const t = useTranslations("Footer");
  const id = useId();
  const [done, setDone] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO: send to the email provider once it is set up.
    setDone(true);
  }

  if (done) {
    return (
      <p role="status" className="max-w-sm">
        {t("newsletterSoon")}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-3">
      <div className="flex border-b border-ink">
        <label htmlFor={`${id}-email`} className="sr-only">
          {t("emailLabel")}
        </label>
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          required
          autoComplete="email"
          spellCheck={false}
          placeholder={t("emailPlaceholder")}
          className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none sm:text-body"
        />
        <button
          type="submit"
          className="shrink-0 py-3 pl-4 font-semibold transition-opacity duration-150 ease-out hover:opacity-60"
        >
          {t("subscribe")}
        </button>
      </div>
      <label className="flex items-start gap-2 text-meta">
        <input type="checkbox" required className="mt-px size-3.5 accent-ink" />
        <span>
          {t.rich("consent", {
            link: (chunks) => (
              <Link href="/legal/privacy" className="underline underline-offset-2">
                {chunks}
              </Link>
            ),
          })}
        </span>
      </label>
    </form>
  );
}
