import { useTranslations } from "next-intl";
import { Container } from "@/components/container";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <Container className="pt-16 md:pt-24">
      <h1 className="text-[clamp(1.25rem,2vw,2rem)] leading-none font-semibold">{t("title")}</h1>
      <p className="mt-5">{t("description")}</p>
      <Link href="/" className="mt-8 inline-block underline decoration-1 underline-offset-4">
        {t("back")}
      </Link>
    </Container>
  );
}
