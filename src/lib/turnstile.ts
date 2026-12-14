/*
 * Cloudflare Turnstile: the notify form proves a person sent it (a check that
 * is usually invisible), so a script can't sign up other people's emails and
 * burn the Brevo quota. The widget is components/turnstile.tsx.
 *
 * Off while TURNSTILE_SECRET is unset (local development). With it, a signup
 * goes through only if Cloudflare confirms the token: success, the "notify"
 * action, and a hostname we serve (TURNSTILE_HOSTNAMES, comma-separated;
 * localhost only outside production). Any failure, Cloudflare unreachable
 * included, rejects the signup.
 */
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const TURNSTILE_ACTION = "notify";

function allowedHostnames() {
  const list = (process.env.TURNSTILE_HOSTNAMES ?? "stintfoundry.com,www.stintfoundry.com")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (process.env.NODE_ENV !== "production") list.push("localhost", "127.0.0.1");
  return new Set(list);
}

export async function verifyTurnstile(token: unknown, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) return true;
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) return false;

  const body = new URLSearchParams({ secret, response: token });
  if (ip !== "unknown") body.set("remoteip", ip);
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
    });
    const result = (await response.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };
    // Cloudflare's test secrets (1x…/2x…/3x…) answer for example.com.
    if (/^[123]x0+[A-Z]+$/.test(secret)) return result.success === true;
    return (
      result.success === true &&
      result.action === TURNSTILE_ACTION &&
      allowedHostnames().has((result.hostname ?? "").toLowerCase())
    );
  } catch (error) {
    console.error("[turnstile] verification failed:", error);
    return false;
  }
}
