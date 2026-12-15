import type { ReactNode } from "react";
import { clsx } from "clsx";
import type { ActivityDef, FieldDef, RecordData } from "@/activities";
import { useI18n } from "@/i18n";
import { FieldInput, type FieldContext } from "./FieldInput";

export interface FormState {
  title: string;
  data: RecordData;
  decision: string | null;
}

interface Props extends FieldContext {
  def: ActivityDef;
  state: FormState;
  onChange: (patch: Partial<FormState>) => void;
  idPrefix: string;
  /** Campos que no se pueden editar (umbral bloqueado de la actividad 07). */
  lockedFields?: Set<string>;
  renderAfterField?: (field: FieldDef) => ReactNode;
  decisionMeta?: ReactNode;
  beforeFields?: ReactNode;
  missing?: Set<string>;
}

/**
 * Las tres partes de cada actividad del libro, en el mismo orden:
 * Qué registras / Campos / Al terminar decides (sección 9 del PRD).
 */
export function FormBody({ def, state, onChange, idPrefix, members, linkable, disabled, lockedFields, renderAfterField, decisionMeta, beforeFields, missing }: Props) {
  const { t, l } = useI18n();
  return (
    <div className="space-y-8">
      <section aria-labelledby={`${idPrefix}-what`}>
        <h2 id={`${idPrefix}-what`} className="eyebrow mb-2">{t("activity.whatYouRecord")}</h2>
        <p className="max-w-prose text-ink">{l(def.intro)}</p>
      </section>

      <section aria-labelledby={`${idPrefix}-fields`} className="space-y-6">
        <h2 id={`${idPrefix}-fields`} className="eyebrow">{t("activity.fields")}</h2>
        <div>
          <label htmlFor={`${idPrefix}-title`} className="label mb-1.5">{t("activity.titleLabel")}</label>
          <input
            id={`${idPrefix}-title`}
            className="input"
            disabled={disabled}
            value={state.title}
            placeholder={l(def.recordName)}
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </div>
        {beforeFields}
        {def.fields.map((f) => (
          <div key={f.id} className={clsx(missing?.has(f.id) && "rounded-md ring-2 ring-warn/40 ring-offset-4 ring-offset-paper")}>
            <FieldInput
              field={f}
              idPrefix={idPrefix}
              value={state.data[f.id]}
              onChange={(v) => onChange({ data: { ...state.data, [f.id]: v } })}
              members={members}
              linkable={linkable}
              disabled={disabled || lockedFields?.has(f.id)}
            />
            {renderAfterField?.(f)}
          </div>
        ))}
      </section>

      <section aria-labelledby={`${idPrefix}-decide`} className="rounded-lg border-2 border-ink/80 bg-white p-4 sm:p-5">
        <fieldset>
          <legend id={`${idPrefix}-decide`} className="mb-3 font-serif text-lg font-semibold">
            {t("activity.youDecide")}
          </legend>
          <div className="flex flex-col gap-2">
            {def.decision.options.map((o) => {
              const checked = state.decision === o.value;
              return (
                <label
                  key={o.value}
                  className={clsx(
                    "flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2",
                    checked ? "border-ink bg-ink text-paper" : "border-paper-line hover:border-ink/40",
                    disabled && "cursor-not-allowed opacity-70",
                  )}
                >
                  <input
                    type="radio"
                    name={`${idPrefix}-decision`}
                    value={o.value}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onChange({ decision: o.value })}
                    className="h-4 w-4 accent-paper"
                  />
                  {l(o.label)}
                </label>
              );
            })}
          </div>
          {decisionMeta && <div className="mt-3 text-sm text-ink-mute">{decisionMeta}</div>}
        </fieldset>
      </section>
    </div>
  );
}
