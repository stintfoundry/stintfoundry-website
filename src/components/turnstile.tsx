"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef } from "react";

// The widget's site key is public. Production uses the stintfoundry.com widget
// unless the variable says otherwise; elsewhere (localhost, Vercel previews,
// whose hostnames the widget doesn't allow) only when set.
const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
  (process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ? "0x4AAAAAAGv26tjzCcMmCqNi" : undefined);
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

let loading: Promise<void> | null = null;

/** Loads Cloudflare's script once, only on pages that show the form. */
function load() {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      reject(new Error("Turnstile script failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * Cloudflare Turnstile widget for the notify form (lib/turnstile.ts checks it
 * on the server). Invisible unless Cloudflare needs the person to tick a box;
 * it puts its token in a hidden "cf-turnstile-response" field of the form.
 * Each token works once, so it is reset whenever `resetKey` changes (a reply
 * from the server). Renders nothing without a site key (see SITE_KEY).
 */
export function Turnstile({ resetKey }: { resetKey: unknown }) {
  const locale = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);

  useEffect(() => {
    if (!SITE_KEY) return;
    let gone = false;
    load()
      .then(() => {
        const api = (window as { turnstile?: TurnstileApi }).turnstile;
        if (gone || !ref.current || !api) return;
        id.current = api.render(ref.current, {
          sitekey: SITE_KEY,
          // Checked on the server (lib/turnstile.ts, TURNSTILE_ACTION).
          action: "notify",
          appearance: "interaction-only",
          theme: "light",
          size: "flexible",
          language: locale,
        });
      })
      .catch(() => {});
    return () => {
      gone = true;
      const api = (window as { turnstile?: TurnstileApi }).turnstile;
      if (id.current && api) api.remove(id.current);
      id.current = null;
    };
  }, [locale]);

  useEffect(() => {
    const api = (window as { turnstile?: TurnstileApi }).turnstile;
    if (id.current && api) api.reset(id.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;
  return <div ref={ref} className="empty:hidden" />;
}

/** Whether the form still lacks a Turnstile token (the check hasn't finished). */
export function missingTurnstileToken(form: HTMLFormElement) {
  return Boolean(SITE_KEY) && !new FormData(form).get("cf-turnstile-response");
}
