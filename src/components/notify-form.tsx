"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { track } from "@/lib/analytics";
import { missingTurnstileToken, Turnstile } from "./turnstile";
import { solidBlock } from "./add-to-cart";
import { ArrowRight } from "./arrow";
import { joinNotifyList, type NotifyState } from "@/lib/notify-action";
import { shippingCountryOptions } from "@/lib/shipping";

const initial: NotifyState = { status: "idle" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Notify-list signup: email, country (only those we ship to, see
 * lib/shipping.ts), consent with a link to the privacy policy, and the solid
 * block as wide as the form. On a product page it also sends the piece and, when
 * there are lengths, the one the person would want, so demand can be read per
 * piece and length. Wording stays on "let me know", never on buying.
 */
export function NotifyForm({
  product,
  lengths = [],
  source,
  intro,
  formClassName = "",
}: {
  /** Product code and name, e.g. "CAST_001 Stint Chain". */
  product?: string;
  lengths?: string[];
  /** Where the signup comes from; defaults to "product" or "notify". */
  source?: string;
  /** Shown above the form and replaced, with the form, by the success message. */
  intro?: ReactNode;
  /** Extra classes for the <form> (e.g. to position it under the intro). */
  formClassName?: string;
}) {
  const t = useTranslations("Notify");
  const locale = useLocale();
  const [state, action, pending] = useActionState(joinNotifyList, initial);
  // Controlled, so nothing typed is lost when a check fails.
  const [email, setEmail] = useState("");
  const [length, setLength] = useState("");
  const [country, setCountry] = useState("");
  const [consent, setConsent] = useState(false);
  const [check, setCheck] = useState<NotifyState["error"] | null>(null);
  const done = state.status === "ok";
  const origin = source ?? (product ? "product" : "notify");

  // Who signed up stays in Brevo; analytics only learns that someone did.
  useEffect(() => {
    if (done) track("notify_signup", { source: origin, product });
  }, [done, origin, product]);

  if (done) {
    return (
      <p role="status" aria-live="polite" className="fade-in">
        {product ? t("successProduct") : t("success")}
      </p>
    );
  }

  const problem = check ?? state.error;
  const error =
    problem === "email"
      ? t("errorEmail")
      : problem === "country"
        ? t("errorCountry")
        : problem === "consent"
          ? t("errorConsent")
          : problem === "rate"
            ? t("errorRate")
            : problem === "verify"
              ? t("errorVerify")
              : problem === "server"
                ? t("errorServer")
                : null;

  return (
    <>
      {intro}
      <form
        action={action}
        noValidate
        // Checked here first, so the form only goes to the server when it can succeed.
        onSubmit={(event) => {
          const problem = !EMAIL.test(email.trim())
            ? "email"
            : !country
              ? "country"
              : !consent
                ? "consent"
                : missingTurnstileToken(event.currentTarget)
                  ? "verify"
                  : null;
          setCheck(problem);
          if (problem) event.preventDefault();
        }}
        className={`space-y-4 ${formClassName}`}
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="source" value={origin} />
        {product && <input type="hidden" name="product" value={product} />}
        {/* Honeypot, hidden from people and assistive tech. */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px opacity-0"
        />

        {lengths.length > 0 && (
          <SelectRow
            label={t("length")}
            name="length"
            value={length}
            onChange={setLength}
            options={[
              { value: "", label: t("lengthUnsure") },
              ...lengths.map((l) => ({ value: l, label: l })),
            ]}
          />
        )}

        <label className="block">
          <span className="sr-only">{t("email")}</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            spellCheck={false}
            placeholder={t("emailPlaceholder")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={problem === "email" || undefined}
            // 16px on phones so iOS doesn't zoom in on focus.
            className="w-full border-b border-current bg-transparent pb-1.5 text-[16px] outline-none placeholder:text-base placeholder:text-current placeholder:uppercase placeholder:opacity-70 focus-visible:border-b-2 focus-visible:pb-[calc(0.375rem-1px)] md:text-base"
          />
        </label>

        <div className="space-y-1.5">
          <SelectRow
            label={t("country")}
            name="country"
            value={country}
            onChange={(value) => {
              setCountry(value);
              if (value && check === "country") setCheck(null);
            }}
            placeholder={t("countryPlaceholder")}
            options={shippingCountryOptions(locale).map((c) => ({ value: c.code, label: c.name }))}
            required
            invalid={problem === "country"}
          />
          <p>{t("countryNote")}</p>
        </div>

        {/* The fine print: a step smaller than the rest. */}
        <label className="flex cursor-pointer items-start gap-2 text-[0.625rem] leading-[1.35]">
          <input
            type="checkbox"
            name="consent"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (e.target.checked && check === "consent") setCheck(null);
            }}
            aria-invalid={problem === "consent" || undefined}
            className="mt-px size-2.5 shrink-0 accent-current"
          />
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

        <Turnstile resetKey={state} />

        <div className="space-y-2">
          <button
            type="submit"
            disabled={pending}
            className={`${solidBlock} cursor-pointer active:scale-[0.97] disabled:cursor-wait`}
          >
            {pending ? t("sending") : t("submit")}
            <ArrowRight className="w-[0.875em] transition-transform duration-200 ease-out group-hover:translate-x-[0.15em]" />
          </button>
          {error && (
            <p role="alert" className="normal-case">
              {error}
            </p>
          )}
        </div>
      </form>
    </>
  );
}

/**
 * A label + value row that opens a native select from anywhere on it: the
 * select is stretched over the whole row and kept invisible, and the row shows
 * the chosen option. Keeps the native picker (and its accessibility) on every
 * device.
 */
function SelectRow({
  label,
  name,
  value,
  onChange,
  options,
  placeholder,
  required,
  invalid,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  /** Shown, and not selectable, while nothing is chosen. */
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
}) {
  const chosen = options.find((o) => o.value === value);
  const shown = chosen?.label ?? placeholder ?? "";
  // Until something is chosen the row reads like the email placeholder: grey
  // (70 %, the lightest that keeps 4.5:1 contrast on the canvas).
  const muted = chosen ? "" : "opacity-70";
  return (
    <label className="relative flex cursor-pointer items-baseline justify-between gap-4 border-b border-current pb-1.5 has-[select:focus-visible]:border-b-2 has-[select:focus-visible]:pb-[calc(0.375rem-1px)]">
      <span className={muted}>{label}</span>
      <span aria-hidden="true" className={`flex items-center gap-1.5 text-right ${muted}`}>
        {shown}
        <svg width="7" height="5" viewBox="0 0 7 5" fill="none" className="shrink-0">
          <path d="M0.5 1L3.5 4L6.5 1" stroke="currentColor" />
        </svg>
      </span>
      <select
        name={name}
        value={value}
        required={required}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value)}
        // 16px so iOS doesn't zoom in on focus, even though it's invisible.
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none text-[16px] opacity-0 outline-none"
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
