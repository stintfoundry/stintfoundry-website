import localFont from "next/font/local";

/**
 * IBM Plex Mono (SIL Open Font License, see fonts/OFL-ibm-plex-mono.txt), Latin
 * subset, Regular 400 only (the site uses one weight). Stand-in for Monograf
 * until there are web font files with a licence.
 */
export const plexMono = localFont({
  src: [{ path: "./fonts/IBMPlexMono-Regular.woff2", weight: "400", style: "normal" }],
  variable: "--font-plex-mono",
  display: "swap",
  // The fallbacks are monospace too (same 0.6em advance), so text doesn't
  // reflow when the web font swaps in. The default would size Arial instead.
  fallback: ["ui-monospace", "Menlo", "Consolas", "monospace"],
  adjustFontFallback: false,
});
