import type { ReactNode } from "react";

/** Native disclosure: works without JavaScript, opens smoothly where supported. */
export function AccordionItem({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-line last:border-b">
      <summary className="flex items-center justify-between py-2.5 transition-opacity duration-150 ease-out hover:opacity-60">
        {title}
        <span
          aria-hidden="true"
          className="text-base leading-none transition-transform duration-200 ease-out group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="space-y-2 pb-4">{children}</div>
    </details>
  );
}
