"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { PREVIEW_COOKIE, SITE_LOCKED } from "@/lib/site-lock";

const hasPreviewCookie = () =>
  document.cookie.split("; ").some((c) => c.startsWith(`${PREVIEW_COOKIE}=`));

/**
 * Renders its children unless the site is in waitlist mode and this browser
 * has no preview cookie (lib/site-lock.ts). Hidden on the server render, so
 * visitors never see it flash.
 */
export function PreviewOnly({ children }: { children: ReactNode }) {
  const visible = useSyncExternalStore(
    () => () => {},
    () => !SITE_LOCKED || hasPreviewCookie(),
    () => !SITE_LOCKED,
  );
  return visible ? children : null;
}
