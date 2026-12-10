/**
 * Right arrow for the solid call-to-action blocks (the home's shop block, add
 * to cart, notify me, checkout): Material Symbols "arrow_forward" (Google,
 * Apache 2.0), inlined, cropped to the glyph. Sized in em so it follows the
 * label.
 */
export function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="160 -800 640 640"
      fill="currentColor"
      className={`h-auto shrink-0 ${className}`}
    >
      <path d="M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z" />
    </svg>
  );
}
