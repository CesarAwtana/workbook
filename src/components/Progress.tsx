import { useI18n } from "@/i18n";
import type { Funnel } from "@/lib/progress";
import { ProgressBar } from "./ui";

export function FunnelView({ funnel }: { funnel: Funnel }) {
  const { t } = useI18n();
  const steps: (keyof Funnel)[] = ["initiatives", "designed", "decided", "production"];
  const max = Math.max(1, ...steps.map((s) => funnel[s]));
  return (
    <ol className="space-y-2">
      {steps.map((s) => (
        <li key={s} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[14rem_1fr_3rem]">
          <span className="text-sm">{t(`report.funnelSteps.${s}`)}</span>
          <span className="order-last col-span-2 sm:order-none sm:col-span-1">
            <span className="block h-3 rounded-full bg-paper-deep">
              <span className="block h-3 rounded-full bg-accent" style={{ width: `${(funnel[s] / max) * 100}%` }} />
            </span>
          </span>
          <span className="text-right font-semibold tabular-nums">{funnel[s]}</span>
        </li>
      ))}
    </ol>
  );
}

export function PartsProgress({ parts }: { parts: { part: number; done: number; total: number }[] }) {
  const { t } = useI18n();
  return (
    <ul className="space-y-3">
      {parts.map((p) => (
        <li key={p.part}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{t(`home.parts.${p.part}`)}</span>
            <span className="tabular-nums text-ink-mute">
              {p.done}/{p.total}
            </span>
          </div>
          <ProgressBar value={(p.done / p.total) * 100} label={t(`home.parts.${p.part}`)} />
        </li>
      ))}
    </ul>
  );
}
