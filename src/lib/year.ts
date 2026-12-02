import { cacheLife } from "next/cache";

/** Current year, cached so pages stay prerenderable (used in ©YYYY marks). */
export async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
