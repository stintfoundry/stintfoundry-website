"use client";

import NextError from "next/error";
import posthog from "posthog-js";
import { useEffect } from "react";

// Catches errors in the root layout and the first render, before autocapture loads.
// Reaches PostHog only if the visitor accepted analytics (lib/analytics.ts);
// otherwise PostHog was never initialized and this does nothing.
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    // global-error must include html and body tags
    <html>
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
