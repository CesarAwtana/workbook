import type { ActivityDef, FieldDef, NumberUnit, RecordData } from "@/activities";

export function isFieldFilled(field: FieldDef, value: unknown): boolean {
  if (value === undefined || value === null) return false;
  switch (field.type) {
    case "number_unit": {
      const v = value as NumberUnit;
      return typeof v.value === "number" && !Number.isNaN(v.value);
    }
    case "multi_choice":
      return Array.isArray(value) && value.length > 0;
    case "table":
      return (
        Array.isArray(value) &&
        value.some((row) => Object.values(row as Record<string, unknown>).some((c) => typeof c === "string" ? c.trim() !== "" : c != null))
      );
    default:
      return typeof value === "string" ? value.trim() !== "" : true;
  }
}

/** Campos obligatorios sin llenar (US-006 / FR-11). */
export function missingRequired(def: ActivityDef, data: RecordData): FieldDef[] {
  return def.fields.filter((f) => f.required && !isFieldFilled(f, data[f.id]));
}

export function canComplete(def: ActivityDef, data: RecordData, decision: string | null | undefined): boolean {
  return missingRequired(def, data).length === 0 && !!decision && def.decision.options.some((o) => o.value === decision);
}
