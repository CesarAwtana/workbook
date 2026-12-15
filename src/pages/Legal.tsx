import { useI18n } from "@/i18n";
import { Alert, PageHeader } from "@/components/ui";

export function Legal({ kind }: { kind: "terms" | "privacy" }) {
  const { t } = useI18n();
  return (
    <article className="max-w-prose space-y-4">
      <PageHeader title={t(kind === "terms" ? "legal.termsTitle" : "legal.privacyTitle")} />
      <Alert tone="warn">{t("legal.draft")}</Alert>
      <p>{t(kind === "terms" ? "legal.termsBody" : "legal.privacyBody")}</p>
    </article>
  );
}
