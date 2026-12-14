"use client";

import { useEffect } from "react";
import { track, type AnalyticsEvent } from "@/lib/analytics";

/**
 * Loads lib/analytics.ts in the browser, which starts PostHog when the visitor
 * has accepted analytics cookies and follows later changes. Renders nothing.
 */
export function PostHogConsent() {
  return null;
}

/** Sends one event when the page that renders it shows (e.g. product_viewed). */
export function TrackOnView({
  event,
  properties,
}: {
  event: AnalyticsEvent;
  properties?: Record<string, unknown>;
}) {
  const key = JSON.stringify(properties ?? {});
  useEffect(() => {
    track(event, JSON.parse(key));
  }, [event, key]);
  return null;
}
