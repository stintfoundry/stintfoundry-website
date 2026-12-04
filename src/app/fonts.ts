import localFont from "next/font/local";

/**
 * IBM Plex Mono (SIL Open Font License, see fonts/OFL-ibm-plex-mono.txt), Latin
 * subset, Regular 400 and Medium 500. Stand-in for Monograf until there are web
 * font files with a licence.
 */
export const plexMono = localFont({
  src: [
    { path: "./fonts/IBMPlexMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexMono-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
