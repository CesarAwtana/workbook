import { describe, expect, it } from "vitest";
import { ACTIVITY_IDS, activities, type FieldDef } from "../src/activities";

const TYPES = ["short_text", "long_text", "single_choice", "multi_choice", "amb", "date", "person", "number_unit", "table", "record_link"];
const localized = (v: unknown) => !!v && typeof v === "object" && typeof (v as { es?: unknown }).es === "string" && (v as { es: string }).es.trim() !== "" && typeof (v as { en?: unknown }).en === "string" && (v as { en: string }).en.trim() !== "";

function checkField(f: FieldDef, where: string) {
  expect(TYPES, `${where}: tipo ${f.type}`).toContain(f.type);
  expect(localized(f.label), `${where}: etiqueta bilingüe`).toBe(true);
  if (f.help) expect(localized(f.help), `${where}: ayuda bilingüe`).toBe(true);
  if (f.type === "single_choice" || f.type === "multi_choice") {
    expect(f.options?.length, `${where}: opciones`).toBeGreaterThan(1);
    f.options!.forEach((o) => expect(localized(o.label)).toBe(true));
  }
  if (f.type === "table") {
    expect(f.columns?.length, `${where}: columnas`).toBeGreaterThan(0);
    f.columns!.forEach((c) => {
      expect(c.type).not.toBe("table");
      checkField(c, `${where}.${c.id}`);
    });
  }
}

describe("configuración de actividades (US-005)", () => {
  it("existen las 16 actividades en orden", () => {
    expect(activities.map((a) => a.id)).toEqual([...ACTIVITY_IDS]);
  });

  it.each(activities.map((a) => [a.id, a] as const))("%s es válida y bilingüe", (_id, a) => {
    for (const k of ["title", "recordName", "context", "intro", "example"] as const) expect(localized(a[k]), k).toBe(true);
    expect(a.fields.length).toBeGreaterThan(0);
    const ids = a.fields.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    a.fields.forEach((f) => checkField(f, `${a.id}.${f.id}`));
    expect(a.fields.some((f) => f.required)).toBe(true);
    expect(a.decision.options.length).toBeGreaterThan(1);
    a.decision.options.forEach((o) => expect(localized(o.label)).toBe(true));
    a.parents.forEach((p) => expect(ACTIVITY_IDS).toContain(p));
    a.nextSteps.forEach((n) => expect(ACTIVITY_IDS).toContain(n.activity));
  });

  it("la actividad 07 bloquea línea base y umbral (US-009)", () => {
    const a07 = activities.find((a) => a.id === "07")!;
    expect(a07.fields.filter((f) => f.lockedAfterStart).map((f) => f.id).sort()).toEqual(["baseline", "threshold"]);
    expect(a07.fields.find((f) => f.id === "baseline")?.type).toBe("number_unit");
  });

  it("el plan de 30 días usa la ruta impresa y decide escalar, ajustar o descartar", () => {
    const p = activities.find((a) => a.id === "P30")!;
    expect(p.route).toBe("/plan-30-dias");
    expect(p.decision.options.map((o) => o.value)).toEqual(["scale", "adjust", "drop"]);
  });
});
