import type { ReactNode } from "react";

/** Native disclosure: a hairline, the label and a plus that turns into a minus when open. */
export function AccordionItem({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-line last:border-b">
      <summary className="flex items-center justify-between py-2.5">
        <span className="nav-link group-hover:decoration-current">{title}</span>
        <span aria-hidden="true">
          <span className="group-open:hidden">+</span>
          <span className="hidden group-open:inline">−</span>
        </span>
      </summary>
      <div className="max-w-[48ch] space-y-2 pb-4">{children}</div>
    </details>
  );
}
