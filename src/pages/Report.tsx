import { Link } from "react-router-dom";
import { Printer } from "lucide-react";
import { activities, getActivity, type NumberUnit } from "@/activities";
import { useI18n } from "@/i18n";
import { useWorkspace } from "@/lib/workspace";
import { recordPath, useWorkspaceRecords } from "@/lib/records";
import { byActivity, byPart, decisionsMade, funnel, pendingDecisions, planProgress, summary, thresholdBeforeStart } from "@/lib/progress";
import type { Profile } from "@/lib/types";
import { Button, PageHeader, ProgressBar, Spinner, StatusBadge } from "@/components/ui";
import { FunnelView, PartsProgress } from "@/components/Progress";

const num = (v: unknown) => {
  const n = v as NumberUnit | undefined;
  return n && typeof n.value === "number" ? `${n.value}${n.unit ? ` ${n.unit}` : ""}` : "—";
};
const who = (members: Profile[], id?: string) => members.find((m) => m.id === id)?.full_name ?? "—";

export default function Report() {
  const { t, l, path, formatDate, formatDateTime } = useI18n();
  const { active, members } = useWorkspace();
  const { records, loading } = useWorkspaceRecords(active?.id);
  if (!active) return null;
  if (loading) return <Spinner label={t("app.loading")} />;

  const s = summary(records);
  const decisions = decisionsMade(records);
  const pending = pendingDecisions(records);
  const pct = thresholdBeforeStart(records);
  const plan = planProgress(records);
  const experiments = records.filter((r) => r.activity_id === "07");
  const decisionLabel = (activityId: string, value?: string) => l(getActivity(activityId)?.decision.options.find((o) => o.value === value)?.label);
  const recent = [...records].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 10);

  return (
    <article className="space-y-8">
      <PageHeader
        eyebrow={active.name}
        title={t("report.title")}
        lead={
          <>
            {t("report.lead")} <span className="block text-sm text-ink-mute">{t("report.generated", { date: formatDateTime(new Date()) })}</span>
          </>
        }
        actions={
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden /> {t("common.print")}
          </Button>
        }
      />

      <section aria-labelledby="sum-h" className="card grid gap-6 p-5 md:grid-cols-2">
        <div>
          <h2 id="sum-h" className="mb-2 text-lg font-semibold">{t("report.overall")}</h2>
          <p className="font-serif text-4xl font-semibold tabular-nums">{s.percent}%</p>
          <div className="my-3">
            <ProgressBar value={s.percent} label={t("report.overall")} />
          </div>
          <p className="text-sm text-ink-soft">{t("report.summaryText", { records: s.records, activities: s.activitiesStarted, complete: s.complete, decisions: s.decisions, pending: s.pending })}</p>
          <p className="mt-2 text-sm text-ink-soft">{t("report.thresholdBefore", { pct: pct === null ? t("report.thresholdNone") : `${pct}%` })}</p>
          {plan.record && plan.day !== null && (
            <p className="mt-2 text-sm text-ink-soft">
              {t("report.plan")}: {plan.day > 30 ? t("plan.finished") : t("plan.day", { day: Math.max(1, plan.day) })} · {plan.completedWeeks}/4
            </p>
          )}
        </div>
        <div>
          <h2 className="mb-3 text-lg font-semibold">{t("report.byPart")}</h2>
          <PartsProgress parts={byPart(records)} />
        </div>
      </section>

      <section aria-labelledby="funnel-h" className="card p-5">
        <h2 id="funnel-h" className="mb-3 text-lg font-semibold">{t("report.funnel")}</h2>
        <FunnelView funnel={funnel(records)} />
      </section>

      <section aria-labelledby="act-h" className="card overflow-x-auto p-5">
        <h2 id="act-h" className="mb-3 text-lg font-semibold">{t("report.byActivity")}</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-ink-mute">
            <tr>
              <th className="py-2 pr-3 font-medium">{t("report.colActivity")}</th>
              <th className="py-2 pr-3 text-right font-medium">{t("report.colRecords")}</th>
              <th className="py-2 pr-3 text-right font-medium">{t("report.colComplete")}</th>
              <th className="py-2 font-medium">{t("report.colStatus")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {byActivity(records).map((p) => (
              <tr key={p.activity.id}>
                <td className="py-2 pr-3">
                  <Link className="hover:underline" to={path(p.activity.route)}>
                    <span className="text-ink-mute">{p.activity.id}</span> {l(p.activity.title)}
                  </Link>
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">{p.total}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{p.complete}</td>
                <td className="py-2"><StatusBadge status={p.status} label={t(`common.status.${p.status}`)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="exp-h" className="card overflow-x-auto p-5">
        <h2 id="exp-h" className="mb-3 text-lg font-semibold">{t("report.experiments")}</h2>
        {experiments.length === 0 ? (
          <p className="text-sm text-ink-mute">{t("report.noExperiments")}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-ink-mute">
              <tr>
                <th className="py-2 pr-3 font-medium">{t("report.colRecord")}</th>
                <th className="py-2 pr-3 font-medium">{t("report.colBaseline")}</th>
                <th className="py-2 pr-3 font-medium">{t("report.colThreshold")}</th>
                <th className="py-2 pr-3 font-medium">{t("report.colResult")}</th>
                <th className="py-2 font-medium">{t("report.colDecision")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-line">
              {experiments.map((e) => {
                const result = records.find((r) => r.activity_id === "09" && r.parent_id === e.id);
                return (
                  <tr key={e.id}>
                    <td className="py-2 pr-3">
                      <Link className="hover:underline" to={path(recordPath("07", e.id))}>{e.title || t("activity.untitled")}</Link>
                      <span className="block text-xs text-ink-mute">{e.started_at ? `${t("report.started")} ${formatDate(e.started_at)}` : t("report.notStarted")}</span>
                    </td>
                    <td className="py-2 pr-3 tabular-nums">{num(e.data.baseline)}</td>
                    <td className="py-2 pr-3 tabular-nums">{num(e.data.threshold)}</td>
                    <td className="py-2 pr-3 tabular-nums">{result ? num(result.data.result) : "—"}</td>
                    <td className="py-2">{result?.decision ? decisionLabel("09", result.decision.value) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <section aria-labelledby="dec-h" className="card overflow-x-auto p-5">
        <h2 id="dec-h" className="mb-3 text-lg font-semibold">{t("report.decisions")}</h2>
        {decisions.length === 0 ? (
          <p className="text-sm text-ink-mute">{t("report.noDecisions")}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-ink-mute">
              <tr>
                <th className="py-2 pr-3 font-medium">{t("report.colRecord")}</th>
                <th className="py-2 pr-3 font-medium">{t("report.colDecision")}</th>
                <th className="py-2 pr-3 font-medium">{t("report.colWho")}</th>
                <th className="py-2 font-medium">{t("report.colWhen")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-line">
              {decisions.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 pr-3">
                    <Link className="hover:underline" to={path(recordPath(r.activity_id, r.id))}>
                      <span className="text-ink-mute">{r.activity_id}</span> {r.title || l(getActivity(r.activity_id)?.recordName)}
                    </Link>
                  </td>
                  <td className="py-2 pr-3 font-medium">{decisionLabel(r.activity_id, r.decision?.value)}</td>
                  <td className="py-2 pr-3">{who(members, r.decision?.decided_by)}</td>
                  <td className="py-2 tabular-nums">{formatDate(r.decision?.decided_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section aria-labelledby="pend-h" className="card p-5">
        <h2 id="pend-h" className="mb-3 text-lg font-semibold">{t("report.pending")}</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-ink-mute">{t("home.noPendingDecisions")}</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {pending.map((r) => (
              <li key={r.id}>
                <Link className="link" to={path(recordPath(r.activity_id, r.id))}>
                  {r.activity_id} · {r.title || l(getActivity(r.activity_id)?.recordName)}
                </Link>{" "}
                <span className="text-ink-mute">· {who(members, r.created_by)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="recent-h" className="card p-5">
        <h2 id="recent-h" className="mb-3 text-lg font-semibold">{t("report.recent")}</h2>
        <ul className="space-y-1 text-sm">
          {recent.map((r) => (
            <li key={r.id}>
              <span className="tabular-nums text-ink-mute">{formatDateTime(r.updated_at)}</span> · {r.activity_id} · {r.title || l(activities.find((a) => a.id === r.activity_id)?.recordName)}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
