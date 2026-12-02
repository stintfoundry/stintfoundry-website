import { notFound } from "next/navigation";

// Unknown URLs inside a locale render the localized 404 (./not-found.tsx).
export default function CatchAllPage() {
  notFound();
}
