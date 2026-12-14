"use client";

import { useEffect } from "react";

/**
 * Last resort, when the root layout itself fails: no fonts, translations or
 * styles are available here, so it is plain and in both languages.
 * Reaches PostHog only if the visitor accepted analytics (lib/analytics.ts);
 * otherwise PostHog was never initialized and this does nothing.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Loaded only here, on an actual crash, so posthog-js never weighs on the
  // pages of visitors who haven't accepted analytics.
  useEffect(() => {
    void import("posthog-js").then(({ default: posthog }) => posthog.captureException(error));
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#fcfbfb",
          color: "#322a29",
          font: "12px/1.35 ui-sans-serif, system-ui, sans-serif",
          textTransform: "uppercase",
          letterSpacing: "0.01em",
        }}
      >
        <main style={{ padding: 24, maxWidth: 360 }}>
          <h1 style={{ font: "inherit", margin: "0 0 12px" }}>Stintfoundry Co.</h1>
          <p style={{ margin: "0 0 12px" }}>
            Something went wrong. <span lang="es">Algo ha fallado.</span>
          </p>
          <p style={{ margin: 0, display: "flex", gap: 16 }}>
            <button
              type="button"
              onClick={reset}
              style={{
                font: "inherit",
                color: "inherit",
                background: "none",
                border: 0,
                padding: 0,
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Try again / Reintentar
            </button>
            {/* A full reload on purpose: the app shell itself failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ color: "inherit", textDecoration: "underline" }}>
              Home / Inicio
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
