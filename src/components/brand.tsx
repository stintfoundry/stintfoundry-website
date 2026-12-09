import type { SVGProps } from "react";

/** Brand marks. They use currentColor. Older marks (SFCO. wordmark, lockup,
    triangle badge, checker strip, text logo) are in the git history. */

type MarkProps = SVGProps<SVGSVGElement>;

/** Red crosshair used as frame corner marks. */
export function Crosshair(props: MarkProps) {
  return (
    <svg viewBox="0 0 40 18" fill="none" aria-hidden="true" {...props}>
      <path
        d="M19.9883 18V0M40 8.99512H0"
        stroke="currentColor"
        strokeWidth="1"
        strokeMiterlimit="10"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Checker logo with the ™ (in place of the dot), in its "0 0 363 108" viewBox. */
const LOGO_MARK_PATHS = [
  "M68.4187 62.466H136.832L115.897 16.9325H47.4828L68.4187 62.466Z",
  "M20.9357 108H89.3493L68.4141 62.4663H0L20.9357 108Z",
  "M157.763 108H226.172L205.242 62.4663H136.828L157.763 108Z",
  "M205.246 62.466H273.655L252.724 16.9325H184.31L205.246 62.466Z",
  "M294.59 108H363.004L342.069 62.4663H273.655L294.59 108Z",
  // ™
  "M338.149 18.88V30.96H335.909V18.88H331.529V17H342.529V18.88H338.149Z",
  "M350.921 24.28L350.981 20.08H350.821L348.021 27.26L345.221 20.08H345.061L345.121 24.28V30.96H343.141V17H345.881L348.021 22.54H348.161L350.321 17H352.901V30.96H350.921V24.28Z",
];

/** The checker logo with ™, used in the header and on the home page. */
export function LogoMark(props: MarkProps) {
  return (
    <svg viewBox="0 0 363 108" fill="currentColor" aria-hidden="true" {...props}>
      {LOGO_MARK_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
