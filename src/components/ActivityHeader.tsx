import { FileDown } from "lucide-react";
import { Link } from "react-router-dom";
import type { ActivityDef } from "@/activities";
import { useI18n } from "@/i18n";

export function ActivityHeader({ def, showTemplate = true }: { def: ActivityDef; showTemplate?: boolean }) {
  const { t, l, path } = useI18n();
  return (
    <header className="mb-6">
      <p className="eyebrow">
        {t("common.chapter", { n: def.chapter })} · {def.id === "P30" ? t("nav.plan") : t("common.activity", { id: def.id })}
      </p>
      <h1 className="mt-1 text-2xl font-semibold leading-tight sm:text-3xl">{l(def.title)}</h1>
      <p className="mt-2 max-w-prose text-ink-soft">{l(def.context)}</p>
      {showTemplate && def.annex && (
        <Link to={path(`/anexo/${def.id}`)} className="no-print mt-3 inline-flex min-h-11 items-center gap-1 text-sm link">
          <FileDown className="h-4 w-4" aria-hidden />
          {t("activity.downloadTemplate")} ({t("common.annex", { letter: def.annex })})
        </Link>
      )}
    </header>
  );
}

export function ExampleBox({ def }: { def: ActivityDef }) {
  const { t, l } = useI18n();
  return (
    <aside className="rounded-md border border-dashed border-ink/25 bg-white/60 px-4 py-3 text-sm">
      <p className="eyebrow mb-1 text-ink-mute">{t("activity.exampleLabel")}</p>
      <p className="text-ink-soft">{l(def.example)}</p>
    </aside>
  );
}
