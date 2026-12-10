"use client";

type NavigateEvent = Event & {
  navigationType: "push" | "replace" | "reload" | "traverse";
  destination: { index: number; key: string };
};
type Navigation = EventTarget & { currentEntry: { index: number; key: string } | null };

/**
 * React skips view transitions on history moves (popstate), so the browser's
 * back and forward run the page transition themselves (globals.css): it holds
 * the popstate, names the current page, starts the view transition, and inside
 * it replays the popstate for Next.js, then names the page that comes in.
 * Back plays the "window" in reverse: the current page (page-old) folds down
 * into the footer hairline, uncovering the previous one (page-new). Forward
 * plays it as a link does: the next page (page-fwd) opens over the current one
 * (page-under), at the scroll it was left at.
 * The popstate listener is POPSTATE_FIRST (lib/popstate-first.ts), inlined in
 * <head> by the layout so it runs before Next.js's own; it hands the event to
 * the handler set here.
 * Back and forward are told apart with the Navigation API; without it (older
 * Safari) every move plays as back. Skipped when the browser already animated
 * the move (a swipe on iOS), with reduced motion, and where view transitions
 * don't exist.
 */
type BackWindow = { __backTransition?: (event: PopStateEvent) => boolean };
if (typeof window !== "undefined" && !(window as BackWindow).__backTransition) listen();

export function BackTransition() {
  return null;
}

function listen() {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let goingBack = true;
  // The browser restores the scroll of the page we go back to right after the
  // popstate, before the old page is captured; while the transition runs we
  // restore it ourselves, from these (scroll of each history entry we left).
  const scrolls = new Map<string, number>();
  let target: number | null = null;
  let replaying = false;
  let running = false;

  const navigation = (window as unknown as { navigation?: Navigation }).navigation;
  navigation?.addEventListener("navigate", (event) => {
    const { navigationType, destination } = event as NavigateEvent;
    const current = navigation.currentEntry;
    if (current) scrolls.set(current.key, window.scrollY);
    if (navigationType !== "traverse") return;
    goingBack = destination.index < (current?.index ?? 0);
    target = scrolls.get(destination.key) ?? 0;
  });

  (window as BackWindow).__backTransition = (event) => {
    const back = goingBack;
    const to = target;
    goingBack = true;
    target = null;
    const old = visiblePage();
    if (
      replaying ||
      running ||
      !old ||
      !document.startViewTransition ||
      (event as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition ||
      reducedMotion.matches
    )
      return false;

    // Next.js won't hear this popstate (POPSTATE_FIRST stops it): it hears the replay.
    running = true;
    const restoration = history.scrollRestoration;
    if (to !== null) history.scrollRestoration = "manual";
    const from = window.scrollY;
    root.style.setProperty("--vt-scroll", `${from}px`);
    if (!back) root.style.setProperty("--vt-open-scroll", `${to ?? 0}px`);
    // Chrome restores the scroll anyway, after this event; put it back just
    // before the old page is captured (animation frames run before capture).
    requestAnimationFrame(() => {
      if (window.scrollY !== from) window.scrollTo({ top: from, behavior: "instant" });
    });
    old.style.viewTransitionName = back ? "page-old" : "page-under";
    let page: HTMLElement | null = null;

    const transition = document.startViewTransition(async () => {
      old.style.viewTransitionName = "";
      // React would start its own view transition for the replay and cancel
      // this one; when starting one throws, it commits without (react-dom).
      const doc = document as { startViewTransition?: unknown };
      doc.startViewTransition = () => {
        throw new Error("A page transition is already running");
      };
      replaying = true;
      window.dispatchEvent(new PopStateEvent("popstate", { state: event.state }));
      replaying = false;
      page = await nextPage(old);
      delete doc.startViewTransition;
      if (to !== null) window.scrollTo({ top: to, behavior: "instant" });
      if (page) page.style.viewTransitionName = back ? "page-new" : "page-fwd";
    });
    transition.finished.finally(() => {
      running = false;
      history.scrollRestoration = restoration;
      root.style.removeProperty("--vt-open-scroll");
      old.style.viewTransitionName = "";
      if (page) page.style.viewTransitionName = "";
    });
    return true;
  };
}

/** The page on screen (Next.js keeps visited ones in the DOM, hidden). */
function visiblePage() {
  return [...document.querySelectorAll<HTMLElement>(".page-shell")].find((page) =>
    page.checkVisibility(),
  );
}

/** The page that replaces `old` once React commits, or null after 1.5 s. */
function nextPage(old: HTMLElement) {
  return new Promise<HTMLElement | null>((resolve) => {
    const started = performance.now();
    const check = () => {
      const page = visiblePage();
      if (page && page !== old) resolve(page);
      else if (performance.now() - started > 1500) resolve(null);
      else setTimeout(check, 10);
    };
    check();
  });
}
