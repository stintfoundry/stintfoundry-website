"use server";

export type NotifyState = {
  status: "idle" | "ok" | "error";
  error?: "email" | "consent" | "server";
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Adds an email to the notify list: validates it, checks consent, then POSTs it
 * to WAITLIST_WEBHOOK_URL with the consent text and date as proof. Without the
 * variable it only logs in development and fails in production, so no signup
 * is ever silently lost.
 */
export async function joinNotifyList(_: NotifyState, form: FormData): Promise<NotifyState> {
  // Honeypot: people never fill this field in; bots do.
  if (form.get("company")) return { status: "ok" };

  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return { status: "error", error: "email" };
  if (form.get("consent") !== "on") return { status: "error", error: "consent" };

  const payload = {
    email,
    locale: String(form.get("locale") ?? ""),
    consent: true,
    consentText: String(form.get("consentText") ?? ""),
    date: new Date().toISOString(),
    source: "notify",
  };

  const url = process.env.WAITLIST_WEBHOOK_URL;
  if (!url) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[notify] signup (no WAITLIST_WEBHOOK_URL set):", payload);
      return { status: "ok" };
    }
    console.error("[notify] WAITLIST_WEBHOOK_URL is not set");
    return { status: "error", error: "server" };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { status: "ok" };
  } catch (error) {
    console.error("[notify] webhook failed:", error);
    return { status: "error", error: "server" };
  }
}
