import { activities, type ActivityDef, type ActivityId } from "@/activities";
import type { WorkbookRecord } from "./types";

/**
 * Cálculos de progreso de la empresa (US-007, US-010, US-020, reporte de la fase 4).
 * Son funciones puras: el panel, el reporte y la vista de consultor usan las mismas.
 */

export type ActivityStatus = "not_started" | "draft" | "complete";
export type StepStatus = "pending" | "in_progress" | "complete";

export interface ActivityProgress {
  activity: ActivityDef;
  status: ActivityStatus;
  total: number;
  complete: number;
  decided: number;
}

export function byActivity(records: WorkbookRecord[]): ActivityProgress[] {
  return activities.map((activity) => {
    const rs = records.filter((r) => r.activity_id === activity.id);
    const complete = rs.filter((r) => r.status === "complete").length;
    return {
      activity,
      total: rs.length,
      complete,
      decided: rs.filter((r) => r.decision).length,
      status: rs.length === 0 ? "not_started" : complete > 0 ? "complete" : "draft",
    };
  });
}

export interface Summary {
  records: number;
  activitiesStarted: number;
  activitiesComplete: number;
  complete: number;
  decisions: number;
  pending: number;
  /** % de las 16 actividades con al menos un registro completo. */
  percent: number;
}

export function summary(records: WorkbookRecord[]): Summary {
  const per = byActivity(records);
  const activitiesComplete = per.filter((p) => p.status === "complete").length;
  return {
    records: records.length,
    activitiesStarted: per.filter((p) => p.status !== "not_started").length,
    activitiesComplete,
    complete: records.filter((r) => r.status === "complete").length,
    decisions: records.filter((r) => r.decision).length,
    pending: records.filter((r) => !r.decision).length,
    percent: Math.round((activitiesComplete / activities.length) * 100),
  };
}

export function byPart(records: WorkbookRecord[]): { part: number; done: number; total: number }[] {
  const per = byActivity(records);
  return [1, 2, 3, 4, 5].map((part) => {
    const items = per.filter((p) => p.activity.part === part);
    return { part, total: items.length, done: items.filter((p) => p.status === "complete").length };
  });
}

export function pendingDecisions(records: WorkbookRecord[]): WorkbookRecord[] {
  return records.filter((r) => !r.decision).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export function decisionsMade(records: WorkbookRecord[]): WorkbookRecord[] {
  return records
    .filter((r) => r.decision)
    .sort((a, b) => (b.decision?.decided_at ?? "").localeCompare(a.decision?.decided_at ?? ""));
}

export interface Funnel {
  initiatives: number;
  designed: number;
  decided: number;
  production: number;
}

/**
 * Embudo: iniciativas (01) → experimentos diseñados (07) → experimentos con decisión
 * (07 con resultado 09 decidido) → soluciones en producción (10 autorizadas).
 */
export function funnel(records: WorkbookRecord[]): Funnel {
  const experiments = records.filter((r) => r.activity_id === "07");
  const decidedResults = records.filter((r) => r.activity_id === "09" && r.decision);
  const decidedExperimentIds = new Set(decidedResults.map((r) => r.parent_id).filter(Boolean));
  const unlinkedDecided = decidedResults.filter((r) => !r.parent_id).length;
  return {
    initiatives: records.filter((r) => r.activity_id === "01").length,
    designed: experiments.length,
    decided: Math.min(experiments.length, experiments.filter((e) => decidedExperimentIds.has(e.id)).length + unlinkedDecided),
    production: records.filter(
      (r) => r.activity_id === "10" && (r.decision?.value === "authorize" || r.decision?.value === "authorize_conditions"),
    ).length,
  };
}

function hasNumber(v: unknown): boolean {
  return !!v && typeof v === "object" && typeof (v as { value?: unknown }).value === "number";
}

/** % de experimentos iniciados que tenían línea base y umbral definidos al empezar. */
export function thresholdBeforeStart(records: WorkbookRecord[]): number | null {
  const started = records.filter((r) => r.activity_id === "07" && r.started_at);
  if (started.length === 0) return null;
  const ok = started.filter((r) => hasNumber(r.data.baseline) && hasNumber(r.data.threshold)).length;
  return Math.round((ok / started.length) * 100);
}

export interface UpcomingReview {
  date: string;
  record: WorkbookRecord;
  label: string;
}

/** Próximas fechas de revisión: actividad 14 (general y por decisión) y 10 (revisión de la autorización). */
export function upcomingReviews(records: WorkbookRecord[], today = new Date()): UpcomingReview[] {
  const todayIso = today.toISOString().slice(0, 10);
  const out: UpcomingReview[] = [];
  for (const r of records) {
    if (r.activity_id === "14") {
      if (typeof r.data.next_review === "string" && r.data.next_review) out.push({ date: r.data.next_review, record: r, label: "" });
      if (Array.isArray(r.data.decisions)) {
        for (const row of r.data.decisions as Record<string, unknown>[]) {
          if (typeof row.next_review === "string" && row.next_review)
            out.push({ date: row.next_review, record: r, label: String(row.decision ?? "") });
        }
      }
    }
    if (r.activity_id === "10" && typeof r.data.review_date === "string" && r.data.review_date) {
      out.push({ date: r.data.review_date, record: r, label: "" });
    }
  }
  return out.filter((u) => u.date >= todayIso).sort((a, b) => a.date.localeCompare(b.date));
}

export interface PlanWeek {
  n: 1 | 2 | 3 | 4;
  activities: ActivityId[];
  status: StepStatus;
}

export interface PlanProgress {
  record: WorkbookRecord | null;
  startDate: string | null;
  day: number | null;
  weeks: PlanWeek[];
  completedWeeks: number;
}

function statusOf(rs: WorkbookRecord[], done: (r: WorkbookRecord) => boolean): StepStatus {
  if (rs.some(done)) return "complete";
  return rs.length ? "in_progress" : "pending";
}

export function planProgress(records: WorkbookRecord[], today = new Date()): PlanProgress {
  const plan = records.filter((r) => r.activity_id === "P30").sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  const of = (id: ActivityId) => records.filter((r) => r.activity_id === id);
  const isComplete = (r: WorkbookRecord) => r.status === "complete";

  const w1a = statusOf(of("05"), isComplete);
  const w1b = statusOf(of("06"), isComplete);
  const w1: StepStatus = w1a === "complete" && w1b === "complete" ? "complete" : w1a === "pending" && w1b === "pending" ? "pending" : "in_progress";
  const w2 = statusOf(of("07"), (r) => !!r.started_at || isComplete(r));
  const w3 = statusOf(of("09"), isComplete);
  const w4: StepStatus = plan?.decision ? "complete" : w3 === "complete" ? "in_progress" : "pending";

  const weeks: PlanWeek[] = [
    { n: 1, activities: ["05", "06"], status: w1 },
    { n: 2, activities: ["07"], status: w2 },
    { n: 3, activities: ["09"], status: w3 },
    { n: 4, activities: ["P30"], status: w4 },
  ];

  const startDate = plan && typeof plan.data.start_date === "string" && plan.data.start_date ? plan.data.start_date : plan?.created_at.slice(0, 10) ?? null;
  let day: number | null = null;
  if (startDate) {
    const start = new Date(`${startDate}T00:00:00`);
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    day = Math.floor((t.getTime() - start.getTime()) / 86_400_000) + 1;
  }
  return { record: plan, startDate, day, weeks, completedWeeks: weeks.filter((w) => w.status === "complete").length };
}

export function lastActivity(records: WorkbookRecord[]): string | null {
  return records.reduce<string | null>((max, r) => (!max || r.updated_at > max ? r.updated_at : max), null);
}

export function experimentsRunning(records: WorkbookRecord[]): number {
  const decidedParents = new Set(records.filter((r) => r.activity_id === "09" && r.decision).map((r) => r.parent_id));
  return records.filter((r) => r.activity_id === "07" && r.started_at && !decidedParents.has(r.id)).length;
}
