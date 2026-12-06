import { Crosshair } from "./brand";

/*
 * Frame fixed to the viewport across the whole site: a hairline down each outer
 * margin, one across the full width under the menu bar and above the footer
 * bar, and a crosshair where they meet.
 * The crosshairs sit over the lines. Never intercepts clicks.
 */
const corners = [
  "left-(--m) top-(--bar) -translate-x-1/2 -translate-y-1/2",
  "right-(--m) top-(--bar) translate-x-1/2 -translate-y-1/2",
  "left-(--m) bottom-(--bar) -translate-x-1/2 translate-y-1/2",
  "right-(--m) bottom-(--bar) translate-x-1/2 translate-y-1/2",
];

export function SiteFrame() {
  return (
    <div
      aria-hidden="true"
      // Stays in place, above the header, during page transitions (globals.css).
      style={{ viewTransitionName: "site-frame" }}
      className="site-frame pointer-events-none fixed inset-0 z-40"
    >
      <span className="absolute inset-y-0 left-(--m) w-px -translate-x-1/2 bg-line" />
      <span className="absolute inset-y-0 right-(--m) w-px translate-x-1/2 bg-line" />
      <span className="absolute inset-x-0 top-(--bar) h-px -translate-y-1/2 bg-line" />
      <span className="absolute inset-x-0 bottom-(--bar) h-px translate-y-1/2 bg-line" />
      {corners.map((position) => (
        <Crosshair
          key={position}
          className={`absolute w-[clamp(1.25rem,2.1cqw,2rem)] text-ink ${position}`}
        />
      ))}
    </div>
  );
}
