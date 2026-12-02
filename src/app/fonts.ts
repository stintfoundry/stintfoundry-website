import { GeistSans } from "geist/font/sans";
import localFont from "next/font/local";

/** Brand display face. Always set in uppercase (see .font-display in globals.css). */
export const pilatWide = localFont({
  src: [
    { path: "./fonts/PilatWide-Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/PilatWide-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/PilatWide-Book.woff2", weight: "450", style: "normal" },
    { path: "./fonts/PilatWide-Demi.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-pilat-wide",
  display: "swap",
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

/** Body face (placeholder until the brand picks one). */
export const bodySans = GeistSans;
