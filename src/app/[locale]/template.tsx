import { ViewTransition, type ReactNode } from "react";

/**
 * Templates remount on every navigation (layouts don't), so each page enters
 * and exits through this boundary: the new page opens in a window that grows
 * from the bottom bar (globals.css, "Page transition").
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {/* Opaque and at least the height between the bars. */}
      <div className="page-shell min-h-[calc(100svh-2*var(--bar))] bg-canvas">{children}</div>
    </ViewTransition>
  );
}
