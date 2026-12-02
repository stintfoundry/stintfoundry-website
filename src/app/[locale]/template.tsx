import { ViewTransition, type ReactNode } from "react";

/**
 * Templates remount on every navigation (layouts don't), so each page enters
 * and exits through this boundary: the old page blurs out into a blue haze and
 * the new one comes into focus. Animations live in globals.css.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
