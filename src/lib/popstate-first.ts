/**
 * Inlined in <head> (app/[locale]/layout.tsx) so it is the first popstate
 * listener, ahead of Next.js's: when components/back-transition.tsx takes a
 * history move over to animate it, Next.js doesn't hear the original event.
 */
export const POPSTATE_FIRST =
  'addEventListener("popstate",function(e){var h=window.__backTransition;if(h&&h(e))e.stopImmediatePropagation()},true)';
