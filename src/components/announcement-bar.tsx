import { useTranslations } from "next-intl";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/store-config";
import { useFormatPrice } from "./price";

/** Thin graphite strip above the header, as every reference store has. */
export function AnnouncementBar() {
  const t = useTranslations("Announcement");
  const formatPrice = useFormatPrice();

  return (
    <div className="flex h-(--announcement-height) items-center justify-center gap-6 bg-ink px-(--gutter) text-meta text-canvas">
      <p>{t("shipping", { amount: formatPrice(FREE_SHIPPING_THRESHOLD, { whole: true }) })}</p>
      <p className="hidden sm:block">{t("preorder")}</p>
    </div>
  );
}
