"use server";

import { getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import { routing, type Locale } from "@/i18n/routing";
import { flushPostHogLogs, logError, logInfo } from "./posthog-logs";
import { isShippingCountry } from "./shipping";
import { verifyTurnstile } from "./turnstile";

export type NotifyState = {
  status: "idle" | "ok" | "error";
  error?: "email" | "country" | "consent" | "rate" | "verify" | "server";
};

type Signup = {
  email: string;
  locale: string;
  source: string;
  product: string;
  length: string;
  /** ISO code of a country we ship to, e.g. "ES". */
  country: string;
  consentText: string;
  date: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SOURCES = ["home", "notify", "product"];

/*
 * Rate limit: at most 5 signups per IP every 10 minutes. Kept in memory, so it
 * only covers one server instance; the real guard against scripts is
 * Cloudflare Turnstile (lib/turnstile.ts), with the honeypot below.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const attempts = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recent.push(now);
  attempts.set(ip, recent);
  if (attempts.size > 5000) {
    for (const [key, times] of attempts) {
      if (times.every((t) => now - t >= WINDOW_MS)) attempts.delete(key);
    }
  }
  return false;
}

/**
 * Adds an email to the notify list, from /notify or from a product page (then
 * with the piece and length the person is interested in). Validates it, checks
 * consent, then stores it, in this order:
 * 1. Brevo, when BREVO_API_KEY and BREVO_LIST_ID are set (the list is the
 *    database: email, date added, language, country, source, piece, length,
 *    consent).
 * 2. Any webhook at WAITLIST_WEBHOOK_URL, as JSON.
 * Without either it only logs in development and fails in production, so no
 * signup is ever silently lost.
 */
export async function joinNotifyList(_: NotifyState, form: FormData): Promise<NotifyState> {
  // Honeypot: people never fill this field in; bots do.
  if (form.get("company")) return { status: "ok" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return { status: "error", error: "rate" };
  // Cloudflare Turnstile (lib/turnstile.ts): proves a person sent the form.
  const human = await verifyTurnstile(form.get("cf-turnstile-response"), ip);
  if (!human) return { status: "error", error: "verify" };

  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return { status: "error", error: "email" };
  const country = String(form.get("country") ?? "").toUpperCase();
  if (!isShippingCountry(country)) return { status: "error", error: "country" };
  if (form.get("consent") !== "on") return { status: "error", error: "consent" };

  const field = (name: string) => String(form.get(name) ?? "").slice(0, 200);
  const locale: Locale = routing.locales.includes(field("locale") as Locale)
    ? (field("locale") as Locale)
    : routing.defaultLocale;
  // The consent text is the one we show, never whatever the browser sent.
  const t = await getTranslations({ locale, namespace: "Notify" });
  const source = SOURCES.includes(field("source")) ? field("source") : "notify";
  const signup: Signup = {
    email,
    locale,
    source,
    product: field("product"),
    length: field("length"),
    country,
    consentText: t("consentPlain"),
    date: new Date().toISOString(),
  };

  try {
    if (process.env.BREVO_API_KEY && process.env.BREVO_LIST_ID) {
      await saveToBrevo(signup);
    } else if (process.env.WAITLIST_WEBHOOK_URL) {
      await saveToWebhook(signup, process.env.WAITLIST_WEBHOOK_URL);
    } else if (process.env.NODE_ENV !== "production") {
      console.info("[notify] signup (no Brevo or webhook configured):", signup);
    } else {
      throw new Error("No notify storage configured (BREVO_API_KEY / WAITLIST_WEBHOOK_URL)");
    }
    logInfo("notify signup saved", { source, locale, country, product: signup.product });
    flushPostHogLogs();
    return { status: "ok" };
  } catch (error) {
    console.error("[notify] could not save signup:", error);
    logError("notify signup failed", {
      source,
      locale,
      country,
      "error.type": error instanceof Error ? error.name : "unknown",
    });
    flushPostHogLogs();
    return { status: "error", error: "server" };
  }
}

/**
 * Creates or updates the contact in the Brevo list. Signing up again never
 * duplicates anyone: the first SIGNUP_DATE is kept and PRODUCT gathers every
 * piece the person asked about ("CAST_001 Stint Chain, CAST_002 Dark Star").
 * The attributes must exist in Brevo (Contacts > Settings > Contact
 * attributes): LOCALE, COUNTRY, SOURCE, PRODUCT, CONSENT_TEXT (text) and
 * SIGNUP_DATE (date); LENGTH (text) only once pieces come in several lengths, since empty
 * values are not sent. If Brevo rejects them, the contact is saved with the
 * email alone rather than lost. The API key needs Contacts: All.
 */
async function saveToBrevo(signup: Signup) {
  const headers = {
    "Content-Type": "application/json",
    accept: "application/json",
    "api-key": process.env.BREVO_API_KEY!,
  };

  // What Brevo already has for this email, if anything.
  const found = await fetch(
    `https://api.brevo.com/v3/contacts/${encodeURIComponent(signup.email)}`,
    { headers },
  );
  const existing: Record<string, unknown> = found.ok ? ((await found.json()).attributes ?? {}) : {};

  const products = new Set(
    String(existing.PRODUCT ?? "")
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean),
  );
  if (signup.product) products.add(signup.product);

  const attributes = Object.fromEntries(
    Object.entries({
      LOCALE: signup.locale,
      COUNTRY: signup.country,
      SOURCE: existing.SOURCE ? "" : signup.source,
      PRODUCT: [...products].join(", "),
      LENGTH: signup.length,
      CONSENT_TEXT: signup.consentText,
      SIGNUP_DATE: existing.SIGNUP_DATE ? "" : signup.date.slice(0, 10),
    }).filter(([, value]) => value),
  );

  const post = (body: object) =>
    fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
  const base = {
    email: signup.email,
    listIds: [Number(process.env.BREVO_LIST_ID)],
    updateEnabled: true,
  };

  let res = await post({ ...base, attributes });
  if (res.status === 400) {
    console.warn(
      "[notify] Brevo rejected the attributes, saving the email only:",
      await res.text(),
    );
    res = await post(base);
  }
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

async function saveToWebhook(signup: Signup, url: string) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...signup, consent: true }),
  });
  if (!res.ok) throw new Error(`Webhook ${res.status}`);
}
