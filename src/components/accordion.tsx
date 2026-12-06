import type { ReactNode } from "react";

/**
 * Native disclosure: a hairline, the label and a plus that turns into a minus
 * when open. Items sharing a `name` form an exclusive group: opening one closes
 * the others. `inset` pads the label and content (e.g. to line up with the grid
 * while the hairlines run the full width of the block).
 */
export function AccordionItem({
  title,
  name,
  inset = "",
  children,
}: {
  title: string;
  name?: string;
  inset?: string;
  children: ReactNode;
}) {
  return (
    <details name={name} className="group border-t border-line">
      <summary className={`flex items-center justify-between py-2.5 ${inset}`}>
        <span className="nav-link group-hover:decoration-current">{title}</span>
        <span aria-hidden="true">
          <span className="group-open:hidden">+</span>
          <span className="hidden group-open:inline">−</span>
        </span>
      </summary>
      <div className={`space-y-2 pb-4 ${inset}`}>
        <div className="max-w-[48ch]">{children}</div>
      </div>
    </details>
  );
}
