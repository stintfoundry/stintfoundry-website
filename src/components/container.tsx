import type { ComponentProps } from "react";

/** Full-width wrapper with the brand gutter, aligned with the hero frame. */
export function Container({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`w-full px-(--gutter) ${className}`} {...props} />;
}
