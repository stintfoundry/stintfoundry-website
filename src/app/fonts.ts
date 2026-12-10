import localFont from "next/font/local";

/**
 * Overused Grotesk by Bao Nguyen / RandomMaerks (SIL Open Font License, see
 * fonts/OFL-overused-grotesk.txt): Regular 400 for everything, Medium 500 on
 * hand (font-medium). Subset to Latin and Latin-1 with punctuation, arrows and
 * the euro sign. Fallback metrics are adjusted from Arial, so text barely
 * moves when the web font swaps in.
 */
export const overusedGrotesk = localFont({
  src: [
    { path: "./fonts/OverusedGrotesk-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/OverusedGrotesk-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-overused-grotesk",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "Helvetica Neue", "Arial", "sans-serif"],
});
