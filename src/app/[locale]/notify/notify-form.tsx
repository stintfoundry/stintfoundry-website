"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { Link } from "@/i18n/navigation";
import { joinNotifyList, type NotifyState } from "./actions";

const initial: NotifyState = { status: "idle" };

/** Email, consent with a link to the privacy policy, and a small solid button. */
export function NotifyForm() {
  const t = useTranslations("Notify");
  const locale = useLocale();
  const [state, action, pending] = useActionState(joinNotifyList, initial);

  if (state.status === "ok") {
    return (
      <p role="status" aria-live="polite">
        {t("success")}
      </p>
    );
  }

  const error =
    state.error === "email"
      ? t("errorEmail")
      : state.error === "consent"
        ? t("errorConsent")
        : state.error === "server"
          ? t("errorServer")
          : null;

  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="consentText" value={t("consentPlain")} />
      {/* Honeypot, hidden from people and assistive tech. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />

      <label className="block">
        <span className="sr-only">{t("email")}</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          spellCheck={false}
          placeholder={t("emailPlaceholder")}
          aria-invalid={state.error === "email" || undefined}
          // 16px on phones so iOS doesn't zoom in on focus.
          className="w-full border-b border-ink bg-transparent pb-1.5 text-[16px] outline-none placeholder:text-ink placeholder:uppercase placeholder:opacity-60 focus-visible:outline-none md:text-base"
        />
      </label>

      <label className="flex cursor-pointer items-start gap-2">
        <input type="checkbox" name="consent" className="mt-0.5 size-3 shrink-0 accent-ink" />
        <span>
          {t.rich("consent", {
            link: (chunks) => (
              <Link href="/legal/privacy" className="body-link">
                {chunks}
              </Link>
            ),
          })}
        </span>
      </label>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-6 cursor-pointer items-center bg-ink px-2 whitespace-nowrap text-canvas transition-transform duration-150 ease-out active:scale-[0.97] disabled:cursor-wait"
        >
          {pending ? t("sending") : t("submit")}
        </button>
        {error && (
          <p role="alert" className="normal-case">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
