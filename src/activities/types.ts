export type Locale = "es" | "en";
export type Localized = Record<Locale, string>;

export const ACTIVITY_IDS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "P30", "15"] as const;
export type ActivityId = (typeof ACTIVITY_IDS)[number];

export type FieldType =
  | "short_text"
  | "long_text"
  | "single_choice"
  | "multi_choice"
  | "amb"
  | "date"
  | "person"
  | "number_unit"
  | "table"
  | "record_link";

export interface ChoiceOption {
  value: string;
  label: Localized;
}

export interface FieldDef {
  id: string;
  type: FieldType;
  label: Localized;
  help?: Localized;
  required?: boolean;
  options?: ChoiceOption[];
  unitPlaceholder?: Localized;
  /** Columnas de una tabla de filas repetibles. */
  columns?: FieldDef[];
  /** Actividades a las que puede apuntar un campo record_link. */
  linkActivities?: ActivityId[];
  /** Actividad 07: queda bloqueado al marcar el experimento como iniciado. */
  lockedAfterStart?: boolean;
}

export interface ActivityDef {
  id: ActivityId;
  chapter: number;
  part: 1 | 2 | 3 | 4 | 5;
  route: string;
  annex?: "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";
  title: Localized;
  recordName: Localized;
  context: Localized;
  intro: Localized;
  fields: FieldDef[];
  decision: { options: ChoiceOption[] };
  parents: ActivityId[];
  nextSteps: { activity: ActivityId; label: Localized }[];
  example: Localized;
}

export interface NumberUnit {
  value: number | null;
  unit: string;
}
export type TableRow = Record<string, unknown>;
export type RecordData = Record<string, unknown>;
