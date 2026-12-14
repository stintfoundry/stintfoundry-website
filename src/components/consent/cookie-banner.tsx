"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  OPEN_SETTINGS_EVENT,
  OPTIONAL_CATEGORIES,
  readConsent,
  saveConsent,
  type Category,
} from "@/lib/consent";

const button =
  "inline-flex h-6 cursor-pointer items-center bg-ink px-2 whitespace-nowrap text-canvas transition-transform duration-150 ease-out active:scale-[0.97]";

const all = (value: boolean) =>
  Object.fromEntries(OPTIONAL_CATEGORIES.map((c) => [c, value])) as Record<Category, boolean>;

/**
 * First visit (or after 12 months): a small panel above the footer. Reject and
 * accept are identical buttons, side by side, accept first (AEPD guidance: same
 * prominence, so reject can't be made weaker); Settings opens
 * the per-category choice. The footer's Cookies link reopens it.
 */
export function CookieBanner() {
  const t = useTranslations("Cookies");
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [choice, setChoice] = useState(() => all(false));

  useEffect(() => {
    if ((OPTIONAL_CATEGORIES as readonly string[]).length === 0) return;
    const saved = readConsent();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser storage once
    if (!saved) setOpen(true);
    const reopen = () => {
      const current = readConsent();
      if (current)
        setChoice(
          Object.fromEntries(OPTIONAL_CATEGORIES.map((c) => [c, current[c]])) as Record<
            Category,
            boolean
          >,
        );
      setSettings(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
  }, []);

  if (!open) return null;

  const decide = (value: Record<Category, boolean>) => {
    saveConsent(value);
    setOpen(false);
    setSettings(false);
  };

  return (
    <section
      aria-label={t("title")}
      className="fixed inset-x-(--inset) bottom-[calc(var(--bar)+var(--g))] z-50 border border-line bg-canvas p-(--g) md:left-auto md:w-[max(22rem,30cqw)]"
    >
      <p className="max-w-[48ch]">
        {t("text")}{" "}
        <Link href="/legal/cookies" className="body-link">
          {t("policy")}
        </Link>
      </p>

      {settings && (
        <ul className="mt-4 space-y-2 border-t border-line pt-3">
          <li className="flex items-start justify-between gap-4">
            <span>
              {t("technical")}
              <span className="block normal-case">{t("technicalText")}</span>
            </span>
            <span>{t("alwaysOn")}</span>
          </li>
          {OPTIONAL_CATEGORIES.map((category) => (
            <li key={category}>
              <label className="flex cursor-pointer items-start justify-between gap-4">
                <span>
                  {t(category)}
                  <span className="block normal-case">{t(`${category}Text`)}</span>
                </span>
                <input
                  type="checkbox"
                  checked={choice[category]}
                  onChange={(e) => setChoice((c) => ({ ...c, [category]: e.target.checked }))}
                  className="mt-0.5 size-3 accent-ink"
                />
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => decide(all(true))} className={button}>
          {t("accept")}
        </button>
        <button type="button" onClick={() => decide(all(false))} className={button}>
          {t("reject")}
        </button>
        {settings ? (
          <button type="button" onClick={() => decide(choice)} className={button}>
            {t("save")}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSettings(true)}
            className="ml-2 cursor-pointer nav-link"
          >
            {t("settings")}
          </button>
        )}
      </div>
    </section>
  );
}
