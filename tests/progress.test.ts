import { describe, expect, it } from "vitest";
import { funnel, planProgress, summary, thresholdBeforeStart, upcomingReviews, experimentsRunning } from "../src/lib/progress";
import { canComplete, missingRequired } from "../src/lib/validation";
import { getActivity } from "../src/activities";
import type { WorkbookRecord } from "../src/lib/types";

let n = 0;
function rec(p: Partial<WorkbookRecord>): WorkbookRecord {
  n += 1;
  return {
    id: `r${n}`, workspace_id: "w", activity_id: "01", parent_id: null, title: null, data: {}, status: "draft", decision: null,
    started_at: null, locale: "es", created_by: "u", created_at: "2026-12-01T10:00:00Z", updated_at: `2026-12-0${(n % 9) + 1}T10:00:00Z`, ...p,
  };
}
const decided = (value: string) => ({ value, decided_by: "u", decided_at: "2026-12-10T10:00:00Z" });

describe("progreso de la empresa", () => {
  const exp = rec({ activity_id: "07", started_at: "2026-12-02T00:00:00Z", data: { baseline: { value: 72, unit: "h" }, threshold: { value: 24, unit: "h" } } });
  const records = [
    rec({ activity_id: "01", status: "complete", decision: decided("continue") }),
    rec({ activity_id: "01" }),
    rec({ activity_id: "05", status: "complete" }),
    rec({ activity_id: "06", status: "complete" }),
    exp,
    rec({ activity_id: "07" }),
    rec({ activity_id: "09", parent_id: exp.id, status: "complete", decision: decided("scale") }),
    rec({ activity_id: "10", decision: decided("authorize_conditions"), data: { review_date: "2099-01-15" } }),
    rec({ activity_id: "14", data: { next_review: "2099-02-01", decisions: [{ decision: "Revisar costos", next_review: "2099-01-20" }] } }),
    rec({ activity_id: "P30", data: { start_date: "2026-12-01" } }),
  ];

  it("resume avance y decisiones", () => {
    const s = summary(records);
    expect(s.records).toBe(10);
    expect(s.activitiesComplete).toBe(4); // 01, 05, 06, 09
    expect(s.percent).toBe(25);
    expect(s.decisions).toBe(3);
    expect(s.pending).toBe(7);
  });

  it("calcula el embudo de experimentos", () => {
    expect(funnel(records)).toEqual({ initiatives: 2, designed: 2, decided: 1, production: 1 });
  });

  it("mide umbrales definidos antes de empezar", () => {
    expect(thresholdBeforeStart(records)).toBe(100);
    expect(thresholdBeforeStart([rec({ activity_id: "07", started_at: "2026-12-01T00:00:00Z" })])).toBe(0);
    expect(thresholdBeforeStart([])).toBeNull();
  });

  it("ordena las próximas revisiones", () => {
    expect(upcomingReviews(records, new Date("2026-12-14")).map((u) => u.date)).toEqual(["2099-01-15", "2099-01-20", "2099-02-01"]);
  });

  it("sigue el plan de 30 días semana a semana", () => {
    const p = planProgress(records, new Date(2026, 11, 14));
    expect(p.day).toBe(14);
    expect(p.weeks.map((w) => w.status)).toEqual(["complete", "complete", "complete", "in_progress"]);
    expect(p.completedWeeks).toBe(3);
  });

  it("cuenta experimentos en curso (iniciados y sin resultado decidido)", () => {
    expect(experimentsRunning(records)).toBe(0);
    expect(experimentsRunning([rec({ activity_id: "07", started_at: "2026-12-01T00:00:00Z" })])).toBe(1);
  });
});

describe("validación para completar (US-006, US-007)", () => {
  const def = getActivity("04")!;
  it("exige obligatorios y decisión", () => {
    expect(missingRequired(def, {}).length).toBe(def.fields.filter((f) => f.required).length);
    const data = {
      problem: "x", destination: "x", indicator: "x", baseline: { value: 3, unit: "días" }, target: { value: 0.2, unit: "días" },
      deadline: "2027-06-30", sponsor: "u",
    };
    expect(missingRequired(def, data)).toEqual([]);
    expect(canComplete(def, data, null)).toBe(false);
    expect(canComplete(def, data, "approve")).toBe(true);
    expect(canComplete(def, data, "otra")).toBe(false);
  });
  it("un número vacío o una tabla sin contenido no cuentan", () => {
    const d07 = getActivity("07")!;
    const missing = missingRequired(d07, { baseline: { value: null, unit: "h" } }).map((f) => f.id);
    expect(missing).toContain("baseline");
    const d02 = getActivity("02")!;
    expect(missingRequired(d02, { changes: [{}], implication: "x" }).map((f) => f.id)).toEqual(["changes"]);
    expect(missingRequired(d02, { changes: [{ change: "Clientes piden rapidez" }], implication: "x" })).toEqual([]);
  });
});
