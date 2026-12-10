/**
 * Right arrow for the solid call-to-action blocks (the home's shop block, add
 * to cart). Sized in em so it follows the label; the stroke scales with it.
 */
export function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 14"
      fill="none"
      className={`h-auto shrink-0 ${className}`}
    >
      <path d="M0 7H14.5M8.5 1L14.5 7L8.5 13" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
