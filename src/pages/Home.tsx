import { Link } from "react-router-dom";
import { activities } from "@/activities";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { trialDaysLeft, useWorkspace } from "@/lib/workspace";
import { useWorkspaceRecords, recordPath } from "@/lib/records";
import { byActivity, byPart, funnel, pendingDecisions, planProgress, summary, upcomingReviews, type ActivityProgress } from "@/lib/progress";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { Alert, ButtonLink, ProgressBar, Spinner, StatusBadge } from "@/components/ui";
import { FunnelView, PartsProgress } from "@/components/Progress";

function ActivityGrid({ items }: { items: ActivityProgress[] }) {
  const { t, l, path } = useI18n();
  return (
    <div className="space-y-8">
      {[1, 2, 3, 4, 5].map((part) => (
        <section key={part} aria-labelledby={`part-${part}`}>
          <h3 id={`part-${part}`} className="eyebrow mb-3">{t(`home.parts.${part}`)}</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items
              .filter((p) => p.activity.part === part)
              .map(({ activity: a, status, total }) => (
                <li key={a.id}>
                  <Link to={path(a.route)} className="card flex h-full flex-col gap-2 p-4 transition-colors hover:border-ink/40">
                    <span className="flex items-center justify-between gap-2 text-xs text-ink-mute">
                      <span>
                        {a.id === "P30" ? t("nav.plan") : a.id} · {t("common.chapter", { n: a.chapter })}
                      </span>
                      <StatusBadge status={status} label={t(`common.status.${status}`)} />
                    </span>
                    <span className="font-serif text-base font-semibold leading-snug">{l(a.title)}</span>
                    {total > 0 && <span className="mt-auto text-xs text-ink-mute">{total === 1 ? t("home.recordsOne") : t("home.records", { n: total })}</span>}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function PublicHome() {
  const { t, path } = useI18n();
  const items: ActivityProgress[] = activities.map((activity) => ({ activity, status: "not_started", total: 0, complete: 0, decided: 0 }));
  return (
    <div className="space-y-10">
      <section className="max-w-prose">
        <p className="eyebrow">{t("app.tagline")}</p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">{t("home.heroTitle")}</h1>
        <p className="mt-3 text-lg text-ink-soft">{t("home.heroLead")}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink to={path("/registro")}>{t("nav.register")}</ButtonLink>
          <ButtonLink to={path("/plan-30-dias")} variant="secondary">{t("home.start")}</ButtonLink>
        </div>
      </section>
      <section aria-labelledby="ex-h">
        <h2 id="ex-h" className="mb-4 text-xl font-semibold">{t("home.exercises")}</h2>
        <ActivityGrid items={items} />
      </section>
    </div>
  );
}

function Dashboard() {
  const { t, l, path, formatDate } = useI18n();
  const { active } = useWorkspace();
  const { records, loading } = useWorkspaceRecords(active?.id);
  if (!active) return null;
  if (loading) return <Spinner label={t("app.loading")} />;

  const days = trialDaysLeft(active.trial_ends_at);
  const s = summary(records);
  const pending = pendingDecisions(records).slice(0, 6);
  const reviews = upcomingReviews(records).slice(0, 5);
  const plan = planProgress(records);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">{active.name}</p>
        <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{t("home.overall")}</h1>
        <p className="mt-1 text-sm text-ink-mute">{days > 1 ? t("workspace.trialDays", { n: days }) : days === 1 ? t("workspace.trialDaysOne") : t("workspace.trialOver")}</p>
      </div>

      <section aria-labelledby="overall-h" className="card grid gap-6 p-5 md:grid-cols-2">
        <div>
          <h2 id="overall-h" className="sr-only">{t("home.overall")}</h2>
          <p className="font-serif text-5xl font-semibold tabular-nums">{s.percent}%</p>
          <p className="mt-1 text-ink-soft">{t("home.overallText", { done: s.activitiesComplete, total: activities.length })}</p>
          <div className="mt-3">
            <ProgressBar value={s.percent} label={t("home.overall")} />
          </div>
          <p className="mt-3 text-sm text-ink-mute">
            {t("report.summaryText", { records: s.records, activities: s.activitiesStarted, complete: s.complete, decisions: s.decisions, pending: s.pending })}
          </p>
          <ButtonLink to={path("/reporte")} variant="secondary" className="mt-4">{t("home.viewReport")}</ButtonLink>
        </div>
        <div>
          <h3 className="label mb-3">{t("home.progressByPart")}</h3>
          <PartsProgress parts={byPart(records)} />
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="plan-h" className="card p-5">
          <h2 id="plan-h" className="mb-3 text-lg font-semibold">{t("home.planProgress")}</h2>
          {plan.record && plan.day !== null ? (
            <>
              <p className="text-sm text-ink-soft">{plan.day > 30 ? t("plan.finished") : t("home.planDay", { day: Math.max(1, plan.day) })}</p>
              <ol className="mt-3 grid grid-cols-4 gap-2">
                {plan.weeks.map((w) => (
                  <li key={w.n} className="text-center">
                    <span className={`block h-2 rounded-full ${w.status === "complete" ? "bg-ok" : w.status === "in_progress" ? "bg-warn" : "bg-paper-deep"}`} />
                    <span className="mt-1 block text-xs text-ink-mute">{t("plan.week", { n: w.n })}</span>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="text-sm text-ink-mute">{t("home.planNotStarted")}</p>
          )}
          <Link to={path("/plan-30-dias")} className="mt-3 inline-block text-sm link">{t("home.openPlan")} →</Link>
        </section>

        <section aria-labelledby="funnel-h" className="card p-5">
          <h2 id="funnel-h" className="mb-3 text-lg font-semibold">{t("home.funnel")}</h2>
          <FunnelView funnel={funnel(records)} />
        </section>

        <section aria-labelledby="pending-h" className="card p-5">
          <h2 id="pending-h" className="mb-3 text-lg font-semibold">{t("home.pendingDecisions")}</h2>
          {pending.length === 0 ? (
            <p className="text-sm text-ink-mute">{t("home.noPendingDecisions")}</p>
          ) : (
            <ul className="space-y-2">
              {pending.map((r) => (
                <li key={r.id}>
                  <Link className="link text-sm" to={path(recordPath(r.activity_id, r.id))}>
                    {r.activity_id} · {r.title || l(activities.find((a) => a.id === r.activity_id)?.recordName)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="reviews-h" className="card p-5">
          <h2 id="reviews-h" className="mb-3 text-lg font-semibold">{t("home.upcomingReviews")}</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-ink-mute">{t("home.noUpcomingReviews")}</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {reviews.map((u, i) => (
                <li key={i}>
                  <span className="font-medium tabular-nums">{formatDate(u.date)}</span> ·{" "}
                  <Link className="link" to={path(recordPath(u.record.activity_id, u.record.id))}>
                    {u.label || u.record.title || t("activity.untitled")}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="acts-h">
        <h2 id="acts-h" className="mb-4 text-xl font-semibold">{t("home.exercises")}</h2>
        <ActivityGrid items={byActivity(records)} />
      </section>
    </div>
  );
}

export default function Home() {
  const { session, loading } = useAuth();
  const { workspaces, loading: wsLoading } = useWorkspace();
  const { t, path } = useI18n();
  if (!isSupabaseConfigured) return <PublicHome />;
  if (loading || (session && wsLoading)) return <Spinner label={t("app.loading")} />;
  if (!session) return <PublicHome />;
  if (workspaces.length === 0)
    return (
      <div className="space-y-4">
        <Alert>{t("workspace.newLead")}</Alert>
        <ButtonLink to={path("/empresa/nueva")}>{t("workspace.create")}</ButtonLink>
      </div>
    );
  return <Dashboard />;
}
