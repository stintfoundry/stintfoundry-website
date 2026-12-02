import localFont from "next/font/local";

/**
 * Radio Canada Big, the site typeface (SIL OFL, from Google Fonts, self-hosted).
 * Variable from Regular (400) to Bold (700): regular for running text, bold for titles.
 */
export const radioCanadaBig = localFont({
  src: "./fonts/RadioCanadaBig-Variable.woff2",
  weight: "400 600",
  variable: "--font-radio-canada-big",
  display: "swap",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});
