import { Crosshair } from "./brand";

/*
 * Frame fixed to the viewport across the whole site: a hairline down each outer
 * margin, one across the full width under the menu bar and above the footer
 * bar, and a crosshair where they meet.
 * The crosshairs sit over the lines. Never intercepts clicks.
 * The frame-* classes are for the home intro (globals.css), which closes the
 * frame in like a scope: lines and crosshairs come in together from the
 * screen edges.
 */
const corners = [
  "frame-cross-tl left-(--m) top-(--bar) -translate-x-1/2 -translate-y-1/2",
  "frame-cross-tr right-(--m) top-(--bar) translate-x-1/2 -translate-y-1/2",
  "frame-cross-bl left-(--m) bottom-(--bar) -translate-x-1/2 translate-y-1/2",
  "frame-cross-br right-(--m) bottom-(--bar) translate-x-1/2 translate-y-1/2",
];

export function SiteFrame() {
  return (
    <div
      aria-hidden="true"
      // Stays in place, above the header, during page transitions (globals.css).
      style={{ viewTransitionName: "site-frame" }}
      className="site-frame pointer-events-none fixed inset-0 z-40"
    >
      <span className="frame-line frame-line-l absolute inset-y-0 left-(--m) w-px -translate-x-1/2 bg-line" />
      <span className="frame-line frame-line-r absolute inset-y-0 right-(--m) w-px translate-x-1/2 bg-line" />
      <span className="frame-line frame-line-t absolute inset-x-0 top-(--bar) h-px -translate-y-1/2 bg-line" />
      <span className="frame-line frame-line-b absolute inset-x-0 bottom-(--bar) h-px translate-y-1/2 bg-line" />
      {corners.map((position) => (
        <Crosshair
          key={position}
          className={`frame-cross absolute w-[clamp(1.25rem,2.1cqw,2rem)] text-ink ${position}`}
        />
      ))}
    </div>
  );
}
