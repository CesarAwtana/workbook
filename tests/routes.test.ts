import { describe, expect, it } from "vitest";
import { matchPath } from "react-router-dom";
import { PRINTED_ROUTES, ROUTE_PATTERNS, canonicalPath, safeNext, splitLocale } from "../src/lib/routes";
import { annexActivities, getActivity } from "../src/activities";

const resolve = (p: string) => canonicalPath(p) ?? p;
const matches = (p: string) => ROUTE_PATTERNS.some((pattern) => matchPath({ path: pattern, end: true }, splitLocale(p).path));

describe("rutas impresas en el libro (US-001)", () => {
  it("son exactamente 24", () => {
    expect(PRINTED_ROUTES).toHaveLength(24);
    expect(new Set(PRINTED_ROUTES).size).toBe(24);
  });

  it.each(PRINTED_ROUTES)("%s existe y apunta a contenido real", (route) => {
    expect(canonicalPath(route)).toBeNull();
    expect(matches(route)).toBe(true);
    const [, kind, id] = route.split("/");
    if (kind === "ej") expect(getActivity(id)?.route).toBe(route);
    if (kind === "anexo") expect(annexActivities.map((a) => a.id)).toContain(id);
  });

  it.each(PRINTED_ROUTES)("%s funciona con /workbook, barra final, mayúsculas e inglés", (route) => {
    for (const variant of [`/workbook${route}`, `${route}/`, route.toUpperCase(), `/WORKBOOK${route.toUpperCase()}/`]) {
      expect(resolve(variant)).toBe(route);
    }
    expect(resolve(`/workbook/en${route}`)).toBe(`/en${route}`);
    expect(matches(`/en${route}`)).toBe(true);
  });

  it("las 8 plantillas del anexo son A–H en el orden del libro", () => {
    expect(annexActivities.map((a) => `${a.annex}${a.id}`)).toEqual(["A04", "B05", "C06", "D07", "E09", "F10", "G11", "H14"]);
  });

  it("completa el cero y acepta /ej/p30", () => {
    expect(resolve("/ej/7")).toBe("/ej/07");
    expect(resolve("/anexo/4/")).toBe("/anexo/04");
    expect(resolve("/ej/P30")).toBe("/plan-30-dias");
    expect(resolve("/workbook")).toBe("/");
    expect(resolve("/workbook/")).toBe("/");
  });
});

describe("safeNext", () => {
  it("solo acepta rutas internas", () => {
    expect(safeNext("/ej/07")).toBe("/ej/07");
    expect(safeNext("https://malo.com")).toBeNull();
    expect(safeNext("//malo.com")).toBeNull();
    expect(safeNext("/\\malo.com")).toBeNull();
    expect(safeNext(null)).toBeNull();
  });
});
