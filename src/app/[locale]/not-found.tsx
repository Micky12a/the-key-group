import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("s");
  return (
    <div className="wrap py-24 text-center">
      <p className="font-display text-6xl font-bold text-brand">404</p>
      <h1 className="mt-3 font-display text-2xl font-semibold">{t("nf404")}</h1>
      <p className="mt-2 text-muted">{t("nf404_p")}</p>
      <Link href="/" className="btn btn-primary mt-6">{t("home")}</Link>
    </div>
  );
}
