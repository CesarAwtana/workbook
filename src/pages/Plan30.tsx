import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { getActivity } from "@/activities";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { useWorkspace } from "@/lib/workspace";
import { createRecord, recordPath, useWorkspaceRecords } from "@/lib/records";
import { planProgress, type StepStatus } from "@/lib/progress";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { ActivityHeader } from "@/components/ActivityHeader";
import { Alert, Button, ButtonLink, ProgressBar, Spinner, StatusBadge } from "@/components/ui";

const icon = (s: StepStatus) =>
  s === "complete" ? <CheckCircle2 className="h-6 w-6 text-ok" aria-hidden /> : s === "in_progress" ? <CircleDot className="h-6 w-6 text-warn" aria-hidden /> : <Circle className="h-6 w-6 text-ink-mute" aria-hidden />;

const statusKey = (s: StepStatus) => (s === "complete" ? "complete" : s === "in_progress" ? "in_progress" : "pending");

export default function Plan30() {
  const def = getActivity("P30")!;
  const { t, l, path, formatDate, locale } = useI18n();
  const { session } = useAuth();
  const { active, canEdit, workspaces } = useWorkspace();
  const { records, loading, refresh } = useWorkspaceRecords(active?.id);
  const [busy, setBusy] = useState(false);
  const loggedIn = isSupabaseConfigured && !!session && workspaces.length > 0;
  const plan = planProgress(records);

  const start = async () => {
    if (!active || !session) return;
    setBusy(true);
    await createRecord({
      workspaceId: active.id,
      userId: session.user.id,
      activityId: "P30",
      locale,
      title: t("plan.title"),
      data: { start_date: new Date().toLocaleDateString("en-CA"), reminders: "on" },
    });
    await refresh();
    setBusy(false);
  };

  return (
    <article className="space-y-6">
      <ActivityHeader def={def} showTemplate={false} />
      <p className="max-w-prose">{t("plan.lead")}</p>

      {loggedIn && !loading && plan.record && plan.day !== null && (
        <div className="card p-5">
          <p className="text-sm text-ink-mute">{t("plan.startedOn", { date: formatDate(plan.startDate) })}</p>
          <p className="mt-1 font-serif text-2xl font-semibold">{plan.day > 30 ? t("plan.finished") : t("plan.day", { day: Math.max(1, plan.day) })}</p>
          <div className="mt-3">
            <ProgressBar value={(plan.completedWeeks / 4) * 100} label={t("plan.title")} />
          </div>
        </div>
      )}

      {loggedIn && loading ? (
        <Spinner label={t("app.loading")} />
      ) : (
        <ol className="space-y-3">
          {plan.weeks.map((w) => {
            const status: StepStatus = loggedIn ? w.status : "pending";
            const current = loggedIn && plan.day !== null && Math.min(4, Math.ceil(Math.max(1, plan.day) / 7)) === w.n;
            return (
              <li key={w.n} className={`card flex gap-4 p-4 ${current ? "border-ink" : ""}`} aria-current={current ? "step" : undefined}>
                <div className="pt-0.5">{icon(status)}</div>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="eyebrow">{t("plan.week", { n: w.n })}</p>
                    {loggedIn && <StatusBadge status={statusKey(status)} label={t(`common.status.${statusKey(status)}`)} />}
                  </div>
                  <h2 className="text-lg font-semibold">{t(`plan.weeks.${w.n}.title`)}</h2>
                  <p className="text-sm text-ink-soft">{t(`plan.weeks.${w.n}.body`)}</p>
                  <div className="flex flex-wrap gap-2">
                    {w.activities
                      .filter((id) => id !== "P30")
                      .map((id) => {
                        const a = getActivity(id)!;
                        return (
                          <Link key={id} to={path(a.route)} className="inline-flex min-h-11 items-center rounded-md border border-paper-line bg-white px-3 text-sm hover:border-ink/40">
                            {id} · {l(a.title)}
                          </Link>
                        );
                      })}
                    {w.n === 4 && loggedIn && plan.record && (
                      <Link to={path(recordPath("P30", plan.record.id))} className="inline-flex min-h-11 items-center rounded-md border border-paper-line bg-white px-3 text-sm hover:border-ink/40">
                        {t("plan.finalDecision")}
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {!loggedIn ? (
        <Alert>
          <p>{t("plan.visitorCta")}</p>
          <ButtonLink className="mt-3" to={`${path(session ? "/empresa/nueva" : "/registro")}?next=${encodeURIComponent(path("/plan-30-dias"))}`}>
            {t("nav.register")}
          </ButtonLink>
        </Alert>
      ) : !loading && !plan.record ? (
        canEdit && <Button onClick={start} disabled={busy}>{t("plan.startPlan")}</Button>
      ) : (
        plan.record && <ButtonLink variant="secondary" to={path(recordPath("P30", plan.record.id))}>{t("plan.details")}</ButtonLink>
      )}
    </article>
  );
}
