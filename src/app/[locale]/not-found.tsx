import { useTranslations } from "next-intl";
import { PageIntro } from "@/components/grid";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <PageIntro
      title={t("title")}
      text={t("description")}
      aside={
        <Link href="/" className="body-link">
          {t("back")}
        </Link>
      }
    />
  );
}
