import { Plus, Trash2 } from "lucide-react";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import type { FieldDef, NumberUnit, TableRow } from "@/activities";
import { useI18n } from "@/i18n";
import type { Profile, WorkbookRecord } from "@/lib/types";

export interface FieldContext {
  members: Profile[];
  linkable: WorkbookRecord[];
  disabled?: boolean;
}

interface Props extends FieldContext {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
  idPrefix: string;
  compact?: boolean;
  labelSuffix?: string;
}

function RadioGroup({ name, options, value, onChange, disabled, inline }: { name: string; options: { value: string; label: string }[]; value: unknown; onChange: (v: string | null) => void; disabled?: boolean; inline?: boolean }) {
  return (
    <div className={clsx("flex gap-2", inline ? "flex-row flex-wrap" : "flex-col")}>
      {options.map((o) => {
        const checked = value === o.value;
        return (
          <label
            key={o.value}
            className={clsx(
              "flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm",
              checked ? "border-ink bg-paper-deep font-medium" : "border-paper-line bg-white hover:border-ink/40",
              disabled && "cursor-not-allowed opacity-70",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={checked}
              disabled={disabled}
              onChange={() => onChange(o.value)}
              onClick={() => checked && onChange(null)}
              className="h-4 w-4 accent-ink"
            />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

export function FieldInput({ field, value, onChange, idPrefix, members, linkable, disabled, compact, labelSuffix }: Props) {
  const { t, l } = useI18n();
  const id = `${idPrefix}-${field.id}`;
  const label = l(field.label) + (labelSuffix ?? "");
  const help = field.help ? l(field.help) : undefined;
  const helpId = help ? `${id}-help` : undefined;
  const requiredMark = field.required ? <span className="ml-1 text-accent-dark" aria-hidden>*</span> : null;

  const groupTypes = ["single_choice", "multi_choice", "amb", "table", "number_unit"];
  if (groupTypes.includes(field.type)) {
    let control: ReactNode = null;
    if (field.type === "amb") {
      control = (
        <RadioGroup
          name={id}
          inline
          disabled={disabled}
          value={value}
          onChange={onChange}
          options={(["A", "M", "B"] as const).map((v) => ({ value: v, label: t(`activity.amb.${v}`) }))}
        />
      );
    } else if (field.type === "single_choice") {
      control = (
        <RadioGroup
          name={id}
          inline={compact}
          disabled={disabled}
          value={value}
          onChange={onChange}
          options={(field.options ?? []).map((o) => ({ value: o.value, label: l(o.label) }))}
        />
      );
    } else if (field.type === "multi_choice") {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      control = (
        <div className="flex flex-col gap-2">
          {(field.options ?? []).map((o) => (
            <label key={o.value} className="flex min-h-11 items-center gap-2 rounded-md border border-paper-line bg-white px-3 py-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 accent-ink"
                disabled={disabled}
                checked={arr.includes(o.value)}
                onChange={(e) => onChange(e.target.checked ? [...arr, o.value] : arr.filter((x) => x !== o.value))}
              />
              {l(o.label)}
            </label>
          ))}
        </div>
      );
    } else if (field.type === "number_unit") {
      const v = (value as NumberUnit | undefined) ?? { value: null, unit: "" };
      control = (
        <div className="flex gap-2">
          <label className="sr-only" htmlFor={`${id}-value`}>{`${label} · ${t("activity.numberPlaceholder")}`}</label>
          <input
            id={`${id}-value`}
            type="number"
            inputMode="decimal"
            step="any"
            className="input w-32"
            placeholder={t("activity.numberPlaceholder")}
            disabled={disabled}
            aria-describedby={helpId}
            value={v.value ?? ""}
            onChange={(e) => onChange({ ...v, value: e.target.value === "" ? null : Number(e.target.value) })}
          />
          <label className="sr-only" htmlFor={`${id}-unit`}>{`${label} · ${t("activity.unitPlaceholder")}`}</label>
          <input
            id={`${id}-unit`}
            className="input flex-1"
            placeholder={field.unitPlaceholder ? l(field.unitPlaceholder) : t("activity.unitPlaceholder")}
            disabled={disabled}
            value={v.unit}
            onChange={(e) => onChange({ ...v, unit: e.target.value })}
          />
        </div>
      );
    } else if (field.type === "table") {
      const rows = Array.isArray(value) ? (value as TableRow[]) : [];
      const cols = field.columns ?? [];
      const setRow = (i: number, row: TableRow) => onChange(rows.map((r, j) => (j === i ? row : r)));
      control = (
        <div className="space-y-3">
          {rows.map((row, i) => (
            <div key={i} className="rounded-md border border-paper-line bg-paper/60 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-mute">{t("activity.row", { n: i + 1 })}</span>
                {!disabled && (
                  <button
                    type="button"
                    className="flex min-h-9 items-center gap-1 rounded px-2 text-xs text-ink-mute hover:text-accent-dark"
                    onClick={() => onChange(rows.filter((_, j) => j !== i))}
                    aria-label={`${t("activity.removeRow")} ${i + 1}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden /> {t("activity.removeRow")}
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {cols.map((c) => (
                  <FieldInput
                    key={c.id}
                    field={c}
                    compact
                    idPrefix={`${id}-${i}`}
                    labelSuffix=""
                    value={row[c.id]}
                    onChange={(cv) => setRow(i, { ...row, [c.id]: cv })}
                    members={members}
                    linkable={linkable}
                    disabled={disabled}
                  />
                ))}
              </div>
            </div>
          ))}
          {!disabled && (
            <button
              type="button"
              className="flex min-h-11 items-center gap-1 rounded-md border border-dashed border-ink/30 px-3 text-sm hover:bg-paper-deep"
              onClick={() => onChange([...rows, {}])}
            >
              <Plus className="h-4 w-4" aria-hidden /> {t("activity.addRow")}
            </button>
          )}
        </div>
      );
    }
    return (
      <fieldset aria-describedby={helpId}>
        <legend className="label mb-2">
          {label}
          {requiredMark}
        </legend>
        {help && <p id={helpId} className="help -mt-1 mb-2">{help}</p>}
        {control}
      </fieldset>
    );
  }

  let input: ReactNode;
  const common = { id, disabled, "aria-describedby": helpId, "aria-required": field.required || undefined };
  switch (field.type) {
    case "long_text":
      input = <textarea {...common} rows={compact ? 2 : 4} className="input resize-y" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "date":
      input = <input {...common} type="date" className="input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)} />;
      break;
    case "person":
      input =
        members.length > 0 ? (
          <select {...common} className="input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)}>
            <option value="">{t("activity.personPlaceholder")}</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.full_name}</option>
            ))}
            {typeof value === "string" && value && !members.some((m) => m.id === value) && <option value={value}>{value}</option>}
          </select>
        ) : (
          <input {...common} className="input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
        );
      break;
    case "record_link":
      input = (
        <select {...common} className="input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)}>
          <option value="">{t("activity.parentNone")}</option>
          {linkable
            .filter((r) => !field.linkActivities || field.linkActivities.includes(r.activity_id))
            .map((r) => (
              <option key={r.id} value={r.id}>
                {r.activity_id} · {r.title || t("activity.untitled")}
              </option>
            ))}
        </select>
      );
      break;
    default:
      input = <input {...common} className="input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <div>
      <label htmlFor={id} className="label mb-1.5">
        {label}
        {requiredMark}
      </label>
      {input}
      {help && <p id={helpId} className="help">{help}</p>}
    </div>
  );
}

/** Texto legible de un valor (reporte, PDF, historial). */
export function formatValue(field: FieldDef, value: unknown, ctx: { l: (v: FieldDef["label"]) => string; t: (k: string) => string; members: Profile[] }): string {
  if (value === null || value === undefined || value === "") return "";
  switch (field.type) {
    case "number_unit": {
      const v = value as NumberUnit;
      return v.value === null ? "" : `${v.value}${v.unit ? ` ${v.unit}` : ""}`;
    }
    case "amb":
      return ctx.t(`activity.amb.${value}`);
    case "single_choice": {
      const o = field.options?.find((x) => x.value === value);
      return o ? ctx.l(o.label) : String(value);
    }
    case "multi_choice":
      return (value as string[]).map((v) => {
        const o = field.options?.find((x) => x.value === v);
        return o ? ctx.l(o.label) : v;
      }).join(", ");
    case "person":
      return ctx.members.find((m) => m.id === value)?.full_name ?? String(value);
    case "table":
      return `${(value as unknown[]).length}`;
    default:
      return String(value);
  }
}
