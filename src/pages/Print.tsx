import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Printer } from "lucide-react";
import { annexActivities, getActivity, type ActivityDef, type FieldDef, type TableRow } from "@/activities";
import { useI18n } from "@/i18n";
import { useWorkspace } from "@/lib/workspace";
import { supabase } from "@/integrations/supabase/client";
import { recordPath } from "@/lib/records";
import type { Profile, WorkbookRecord } from "@/lib/types";
import { formatValue } from "@/components/FieldInput";
import { Button, ButtonLink, Spinner } from "@/components/ui";

const WORKBOOK_URL = "cesarhcarpio.com/workbook";

function PrintField({ field, value, members, blank }: { field: FieldDef; value: unknown; members: Profile[]; blank: boolean }) {
  const { t, l } = useI18n();
  const fmt = (f: FieldDef, v: unknown) => formatValue(f, v, { l, t, members });
  if (field.type === "table") {
    const rows = blank ? [{}, {}, {}, {}] : ((value as TableRow[] | undefined) ?? []);
    return (
      <div className="break-inside-avoid">
        <p className="mb-1 text-sm font-semibold">{l(field.label)}</p>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {field.columns?.map((c) => (
                <th key={c.id} className="border border-ink/30 px-2 py-1 text-left font-medium">{l(c.label)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {field.columns?.map((c) => (
                  <td key={c.id} className="h-8 border border-ink/30 px-2 py-1 align-top">{blank ? "" : fmt(c, r[c.id])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  const text = blank ? "" : fmt(field, value);
  const options = field.type === "amb" ? ["A", "M", "B"].map((v) => t(`activity.amb.${v}`)) : field.options?.map((o) => l(o.label));
  return (
    <div className="break-inside-avoid">
      <p className="text-sm font-semibold">{l(field.label)}</p>
      {blank && options ? (
        <p className="mt-1 text-sm">{options.map((o) => `☐ ${o}`).join("   ")}</p>
      ) : (
        <p className={`mt-1 whitespace-pre-wrap border-b border-ink/30 pb-1 text-sm ${blank ? (field.type === "long_text" ? "h-20" : "h-7") : ""}`}>{text}</p>
      )}
    </div>
  );
}

function PrintSheet({ def, record, members }: { def: ActivityDef; record?: WorkbookRecord; members: Profile[] }) {
  const { t, l, formatDate } = useI18n();
  const blank = !record;
  return (
    <div className="mx-auto max-w-3xl space-y-5 bg-white p-6 print:p-0">
      <header className="border-b-2 border-ink pb-3">
        <p className="text-xs uppercase tracking-wider text-ink-mute">
          {t("app.book")} · {t("common.chapter", { n: def.chapter })}
          {def.annex ? ` · ${t("common.annex", { letter: def.annex })}` : ""}
        </p>
        <h1 className="mt-1 text-2xl font-semibold">{l(def.title)}</h1>
        {record?.title && <p className="mt-1 text-lg">{record.title}</p>}
        <p className="mt-1 text-sm text-ink-soft">{l(def.intro)}</p>
      </header>
      {def.fields.map((f) => (
        <PrintField key={f.id} field={f} value={record?.data[f.id]} members={members} blank={blank} />
      ))}
      <div className="break-inside-avoid border-2 border-ink p-3">
        <p className="font-semibold">{t("activity.youDecide")}</p>
        <p className="mt-1 text-sm">
          {def.decision.options.map((o) => `${record?.decision?.value === o.value ? "☒" : "☐"} ${l(o.label)}`).join("   ")}
        </p>
        {record?.decision && (
          <p className="mt-1 text-xs text-ink-mute">
            {t("activity.decisionBy", { name: members.find((m) => m.id === record.decision?.decided_by)?.full_name ?? "—", date: formatDate(record.decision.decided_at) })}
          </p>
        )}
      </div>
      <footer className="pt-2 text-xs text-ink-mute">{t("annex.url", { url: `${WORKBOOK_URL}${def.route}` })}</footer>
    </div>
  );
}

export function Annex() {
  const { nn } = useParams();
  const { t, l, path } = useI18n();
  const def = getActivity(nn);
  if (!def || !def.annex) {
    return (
      <div className="space-y-4">
        <p>{t("annex.notFound")}</p>
        <ul className="space-y-2">
          {annexActivities.map((a) => (
            <li key={a.id}>
              <Link className="link" to={path(`/anexo/${a.id}`)}>
                {t("common.annex", { letter: a.annex! })} · {l(a.title)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="no-print space-y-3">
        <p className="eyebrow">{t("common.chapter", { n: def.chapter })}</p>
        <h1 className="text-2xl font-semibold">{t("annex.title", { letter: def.annex, title: l(def.title) })}</h1>
        <p className="text-ink-soft">{t("annex.lead")}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden /> {t("common.print")}
          </Button>
          <ButtonLink variant="secondary" to={path(def.route)}>{t("annex.fillOnline")}</ButtonLink>
        </div>
      </div>
      <div className="card print:border-0">
        <PrintSheet def={def} members={[]} />
      </div>
    </div>
  );
}

export function PrintRecord() {
  const { recordId } = useParams();
  const { t, path } = useI18n();
  const { members } = useWorkspace();
  const [record, setRecord] = useState<WorkbookRecord | null>(null);

  useEffect(() => {
    supabase.from("records").select("*").eq("id", recordId).maybeSingle().then(({ data }) => setRecord(data as WorkbookRecord | null));
  }, [recordId]);

  if (!record) return <Spinner label={t("app.loading")} />;
  const def = getActivity(record.activity_id)!;
  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap gap-2">
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden /> {t("common.print")}
        </Button>
        <ButtonLink variant="secondary" to={path(recordPath(record.activity_id, record.id))}>{t("common.back")}</ButtonLink>
      </div>
      <div className="card print:border-0">
        <PrintSheet def={def} record={record} members={members} />
      </div>
    </div>
  );
}
