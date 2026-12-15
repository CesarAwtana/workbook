import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, FileDown, Lock, Trash2 } from "lucide-react";
import { getActivity, type ActivityDef, type FieldDef, type NumberUnit } from "@/activities";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { useWorkspace } from "@/lib/workspace";
import { supabase } from "@/integrations/supabase/client";
import { canComplete, missingRequired } from "@/lib/validation";
import { recordPath } from "@/lib/records";
import type { Comment, Profile, ThresholdChange, WorkbookRecord } from "@/lib/types";
import { ActivityHeader } from "@/components/ActivityHeader";
import { FormBody, type FormState } from "@/components/FormBody";
import { Alert, Button, ButtonLink, Spinner, StatusBadge } from "@/components/ui";

type SaveState = "idle" | "pending" | "saving" | "saved" | "error" | "conflict";

function nameOf(members: Profile[], id: string | null | undefined): string {
  return members.find((m) => m.id === id)?.full_name ?? "—";
}

function numberText(v: unknown): string {
  const n = v as NumberUnit | undefined;
  return n && n.value !== null && n.value !== undefined ? `${n.value}${n.unit ? ` ${n.unit}` : ""}` : "—";
}

function ThresholdChangeForm({ field, record, onDone }: { field: FieldDef; record: WorkbookRecord; onDone: (newValue: NumberUnit, rec: WorkbookRecord) => void }) {
  const { t, l } = useI18n();
  const { session } = useAuth();
  const current = (record.data[field.id] as NumberUnit | undefined) ?? { value: null, unit: "" };
  const [value, setValue] = useState<string>(current.value?.toString() ?? "");
  const [unit, setUnit] = useState(current.unit);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const id = `chg-${field.id}`;

  const submit = async () => {
    if (!reason.trim()) {
      setError(t("experiment.reasonRequired"));
      return;
    }
    if (!session) return;
    setBusy(true);
    const next: NumberUnit = { value: value === "" ? null : Number(value), unit };
    const { error: e1 } = await supabase.from("threshold_changes").insert({
      record_id: record.id,
      field: field.id,
      old_value: JSON.stringify(current),
      new_value: JSON.stringify(next),
      reason: reason.trim(),
      changed_by: session.user.id,
    });
    if (e1) {
      setError(t("common.error"));
      setBusy(false);
      return;
    }
    const { data, error: e2 } = await supabase
      .from("records")
      .update({ data: { ...record.data, [field.id]: next } })
      .eq("id", record.id)
      .select("*")
      .single();
    setBusy(false);
    if (e2 || !data) {
      setError(t("common.error"));
      return;
    }
    onDone(next, data as WorkbookRecord);
  };

  return (
    <div className="mt-3 space-y-3 rounded-md border border-warn/40 bg-warn-soft/50 p-3">
      <p className="font-medium">{t("experiment.changeTitle", { field: l(field.label).toLowerCase() })}</p>
      <div className="flex gap-2">
        <div>
          <label htmlFor={`${id}-v`} className="label mb-1">{t("experiment.newValue")}</label>
          <input id={`${id}-v`} type="number" step="any" className="input w-32" value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <div className="flex-1">
          <label htmlFor={`${id}-u`} className="label mb-1">{t("activity.unitPlaceholder")}</label>
          <input id={`${id}-u`} className="input" value={unit} onChange={(e) => setUnit(e.target.value)} />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-r`} className="label mb-1">{t("experiment.reason")}</label>
        <textarea id={`${id}-r`} rows={2} className="input" value={reason} onChange={(e) => setReason(e.target.value)} aria-required />
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <Button onClick={submit} disabled={busy}>{t("common.save")}</Button>
    </div>
  );
}

function OriginalThreshold({ parent, changes, members }: { parent: WorkbookRecord | null; changes: ThresholdChange[]; members: Profile[] }) {
  const { t } = useI18n();
  if (!parent || parent.activity_id !== "07") return <Alert>{t("experiment.noExperiment")}</Alert>;
  const firstThreshold = changes.find((c) => c.field === "threshold");
  const firstBaseline = changes.find((c) => c.field === "baseline");
  const original = (raw: string | null | undefined, fallback: unknown) => {
    if (raw) {
      try {
        return numberText(JSON.parse(raw));
      } catch {
        return raw;
      }
    }
    return numberText(fallback);
  };
  return (
    <div className="rounded-lg border-2 border-ok/40 bg-ok-soft/60 p-4">
      <p className="text-sm text-ink-soft">{t("experiment.fromExperiment", { title: parent.title || t("activity.untitled") })}</p>
      <dl className="mt-2 grid grid-cols-2 gap-3">
        <div>
          <dt className="text-xs uppercase tracking-wide text-ink-mute">{t("experiment.originalBaseline")}</dt>
          <dd className="text-lg font-semibold">{original(firstBaseline?.old_value, parent.data.baseline)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-ink-mute">{t("experiment.originalThreshold")}</dt>
          <dd className="text-lg font-semibold">{original(firstThreshold?.old_value, parent.data.threshold)}</dd>
        </div>
      </dl>
      {changes.length > 0 && <ChangeHistory changes={changes} members={members} />}
    </div>
  );
}

function ChangeHistory({ changes, members }: { changes: ThresholdChange[]; members: Profile[] }) {
  const { t, l, formatDate } = useI18n();
  const def = getActivity("07")!;
  const parse = (s: string | null) => {
    try {
      return numberText(s ? JSON.parse(s) : null);
    } catch {
      return s ?? "—";
    }
  };
  return (
    <div className="mt-3">
      <p className="text-sm font-medium">{t("experiment.history")}</p>
      <ul className="mt-1 space-y-1 text-sm text-ink-soft">
        {changes.map((c) => (
          <li key={c.id}>
            {t("experiment.historyItem", {
              who: nameOf(members, c.changed_by),
              field: l(def.fields.find((f) => f.id === c.field)?.label).toLowerCase(),
              from: parse(c.old_value),
              to: parse(c.new_value),
              date: formatDate(c.changed_at),
              reason: c.reason,
            })}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Comments({ recordId, members }: { recordId: string; members: Profile[] }) {
  const { t, formatDateTime } = useI18n();
  const { session } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from("comments").select("*").eq("record_id", recordId).order("created_at");
    setComments((data ?? []) as Comment[]);
  }, [recordId]);
  useEffect(() => {
    void load();
  }, [load]);

  const submit = async () => {
    if (!body.trim() || !session) return;
    setBusy(true);
    await supabase.from("comments").insert({ record_id: recordId, author_id: session.user.id, body: body.trim() });
    setBody("");
    setBusy(false);
    void load();
  };

  return (
    <section aria-labelledby="comments-h" className="no-print">
      <h2 id="comments-h" className="mb-3 text-lg font-semibold">{t("activity.comments")}</h2>
      {comments.length === 0 ? (
        <p className="text-sm text-ink-mute">{t("activity.noComments")}</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="rounded-md border border-paper-line bg-white px-3 py-2">
              <p className="text-xs text-ink-mute">
                <span className="font-medium text-ink">{nameOf(members, c.author_id)}</span> · {formatDateTime(c.created_at)}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{c.body}</p>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 space-y-2">
        <label htmlFor="new-comment" className="sr-only">{t("activity.commentPlaceholder")}</label>
        <textarea id="new-comment" rows={2} className="input" placeholder={t("activity.commentPlaceholder")} value={body} onChange={(e) => setBody(e.target.value)} />
        <Button variant="secondary" onClick={submit} disabled={busy || !body.trim()}>{t("activity.commentSubmit")}</Button>
      </div>
    </section>
  );
}

export function RecordEditorView({ def, recordId }: { def: ActivityDef; recordId: string }) {
  const { t, l, path, formatDate, formatDateTime, formatTime } = useI18n();
  const { session } = useAuth();
  const { members, canEdit, isOwner } = useWorkspace();
  const navigate = useNavigate();
  const userId = session?.user.id;

  const [record, setRecord] = useState<WorkbookRecord | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [state, setState] = useState<FormState>({ title: "", data: {}, decision: null });
  const [related, setRelated] = useState<WorkbookRecord[]>([]);
  const [changes, setChanges] = useState<ThresholdChange[]>([]);
  const [save, setSave] = useState<SaveState>("idle");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [showMissing, setShowMissing] = useState(false);
  const [changing, setChanging] = useState<string | null>(null);

  const recordRef = useRef<WorkbookRecord | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const timer = useRef<number | undefined>(undefined);
  const pendingRef = useRef(false);
  const persistRef = useRef<(extra?: Partial<WorkbookRecord>) => Promise<void>>();

  const load = useCallback(async () => {
    const { data } = await supabase.from("records").select("*").eq("id", recordId).maybeSingle();
    if (!data) {
      setNotFound(true);
      return;
    }
    const rec = data as WorkbookRecord;
    recordRef.current = rec;
    setRecord(rec);
    setState({ title: rec.title ?? "", data: rec.data ?? {}, decision: rec.decision?.value ?? null });
    const { data: ws } = await supabase.from("records").select("*").eq("workspace_id", rec.workspace_id).neq("id", rec.id);
    setRelated((ws ?? []) as WorkbookRecord[]);
    const changeTarget = rec.activity_id === "09" ? rec.parent_id : rec.id;
    if (changeTarget) {
      const { data: ch } = await supabase.from("threshold_changes").select("*").eq("record_id", changeTarget).order("changed_at");
      setChanges((ch ?? []) as ThresholdChange[]);
    } else setChanges([]);
  }, [recordId]);

  useEffect(() => {
    void load();
  }, [load]);

  const persist = useCallback(
    async (extra: Partial<WorkbookRecord> = {}) => {
      const rec = recordRef.current;
      if (!rec || !userId) return;
      pendingRef.current = false;
      const s = stateRef.current;
      const decision =
        s.decision === null
          ? null
          : rec.decision?.value === s.decision
            ? rec.decision
            : { value: s.decision, decided_by: userId, decided_at: new Date().toISOString() };
      setSave("saving");
      const { data, error } = await supabase
        .from("records")
        .update({ title: s.title || null, data: s.data, decision, ...extra })
        .eq("id", rec.id)
        .eq("updated_at", rec.updated_at)
        .select("*");
      if (error) {
        setSave("error");
        timer.current = window.setTimeout(() => void persist(extra), 5000);
        return;
      }
      if (!data || data.length === 0) {
        setSave("conflict");
        return;
      }
      const updated = data[0] as WorkbookRecord;
      recordRef.current = updated;
      setRecord(updated);
      setSave("saved");
      setSavedAt(new Date());
    },
    [userId],
  );
  persistRef.current = persist;

  const onChange = (patch: Partial<FormState>) => {
    setState((s) => ({ ...s, ...patch }));
    if (save === "conflict") return;
    setSave("pending");
    pendingRef.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void persist(), 1500);
  };

  // Guarda lo pendiente al salir de la página (o al cambiar de idioma).
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (pendingRef.current) void persistRef.current?.();
    },
    [],
  );

  const parent = useMemo(() => related.find((r) => r.id === record?.parent_id) ?? null, [related, record]);
  const children = useMemo(() => related.filter((r) => r.parent_id === record?.id), [related, record]);
  const parentOptions = useMemo(() => related.filter((r) => def.parents.includes(r.activity_id)), [related, def]);

  if (notFound) return <Navigate to={path(def.route)} replace />;
  if (!record) return <Spinner label={t("app.loading")} />;

  const editable = canEdit && save !== "conflict";
  const started = def.id === "07" && !!record.started_at;
  const locked = new Set(started ? def.fields.filter((f) => f.lockedAfterStart).map((f) => f.id) : []);
  const missing = missingRequired(def, state.data);
  const completable = canComplete(def, state.data, state.decision);

  const flush = async () => {
    window.clearTimeout(timer.current);
    await persist();
  };

  const setStatus = async (status: "draft" | "complete") => {
    if (status === "complete" && !completable) {
      setShowMissing(true);
      return;
    }
    setShowMissing(false);
    window.clearTimeout(timer.current);
    await persist({ status });
  };

  const startExperiment = async () => {
    if (!window.confirm(t("experiment.startConfirm"))) return;
    window.clearTimeout(timer.current);
    await persist({ started_at: new Date().toISOString() });
  };

  const setParent = async (parentId: string) => {
    window.clearTimeout(timer.current);
    await persist({ parent_id: parentId || null });
  };

  const remove = async () => {
    if (!window.confirm(t("activity.deleteConfirm"))) return;
    await supabase.from("records").delete().eq("id", record.id);
    navigate(path(def.route));
  };

  const saveLabel =
    save === "saving"
      ? t("activity.saving")
      : save === "pending"
        ? t("activity.unsaved")
        : save === "error"
          ? t("activity.saveError")
          : savedAt
            ? t("activity.saved", { time: formatTime(savedAt) })
            : t("activity.updatedAt", { date: formatDateTime(record.updated_at) });

  const hasBaselineAndThreshold =
    typeof (state.data.baseline as NumberUnit | undefined)?.value === "number" && typeof (state.data.threshold as NumberUnit | undefined)?.value === "number";

  return (
    <article className="space-y-8">
      <div>
        <ActivityHeader def={def} />
        <div className="no-print flex flex-wrap items-center gap-3 text-sm">
          <StatusBadge status={record.status} label={t(`common.status.${record.status}`)} />
          <span className="text-ink-mute" role="status" aria-live="polite">{saveLabel}</span>
          <span className="text-ink-mute">· {t("activity.createdBy", { name: nameOf(members, record.created_by) })}</span>
        </div>
      </div>

      {save === "conflict" && (
        <Alert tone="error">
          {t("activity.conflict")}{" "}
          <button type="button" className="link" onClick={() => window.location.reload()}>{t("activity.reload")}</button>
        </Alert>
      )}
      {!canEdit && <Alert>{t("activity.readOnly")}</Alert>}

      {(def.parents.length > 0 || parent) && (
        <section aria-labelledby="parent-h" className="card p-4">
          <h2 id="parent-h" className="label mb-2">{t("activity.parent")}</h2>
          {editable ? (
            <select aria-labelledby="parent-h" className="input" value={record.parent_id ?? ""} onChange={(e) => void setParent(e.target.value)}>
              <option value="">{t("activity.parentNone")}</option>
              {parentOptions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.activity_id} · {l(getActivity(r.activity_id)?.recordName)} · {r.title || t("activity.untitled")}
                </option>
              ))}
            </select>
          ) : parent ? (
            <Link className="link" to={path(recordPath(parent.activity_id, parent.id))}>
              {parent.activity_id} · {parent.title || t("activity.untitled")}
            </Link>
          ) : (
            <p className="text-ink-mute">{t("activity.parentNone")}</p>
          )}
          {parent && editable && (
            <Link className="mt-2 inline-block text-sm link" to={path(recordPath(parent.activity_id, parent.id))}>
              {parent.title || t("activity.untitled")} →
            </Link>
          )}
        </section>
      )}

      {def.id === "09" && <OriginalThreshold parent={parent} changes={changes} members={members} />}

      {def.id === "07" && (
        <div className="no-print">
          {started ? (
            <Alert tone="ok">
              <Lock className="mr-1 inline h-4 w-4" aria-hidden />
              {t("experiment.started", { date: formatDate(record.started_at) })}
            </Alert>
          ) : (
            <Alert tone="warn">
              <p>{t("experiment.notStarted")}</p>
              {editable && (
                <div className="mt-2">
                  <Button variant="secondary" onClick={startExperiment} disabled={!hasBaselineAndThreshold}>{t("experiment.start")}</Button>
                  {!hasBaselineAndThreshold && <p className="mt-1 text-xs">{t("experiment.startNeedsValues")}</p>}
                </div>
              )}
            </Alert>
          )}
        </div>
      )}

      <FormBody
        def={def}
        state={state}
        onChange={onChange}
        idPrefix={`r${record.id.slice(0, 8)}`}
        members={members}
        linkable={related}
        disabled={!editable}
        lockedFields={locked}
        missing={showMissing ? new Set(missing.map((f) => f.id)) : undefined}
        renderAfterField={(f) =>
          locked.has(f.id) ? (
            <div className="no-print mt-2">
              <p className="flex items-center gap-1 text-xs text-ink-mute">
                <Lock className="h-3 w-3" aria-hidden /> {t("experiment.locked")}
              </p>
              {editable &&
                (changing === f.id ? (
                  <ThresholdChangeForm
                    field={f}
                    record={record}
                    onDone={(v, rec) => {
                      recordRef.current = rec;
                      setRecord(rec);
                      setState((s) => ({ ...s, data: { ...s.data, [f.id]: v } }));
                      setChanging(null);
                      void load();
                    }}
                  />
                ) : (
                  <button type="button" className="mt-1 text-sm link" onClick={() => setChanging(f.id)}>{t("experiment.change")}</button>
                ))}
            </div>
          ) : null
        }
        decisionMeta={
          record.decision && state.decision === record.decision.value
            ? t("activity.decisionBy", { name: nameOf(members, record.decision.decided_by), date: formatDateTime(record.decision.decided_at) })
            : null
        }
      />

      {def.id === "07" && changes.length > 0 && <ChangeHistory changes={changes} members={members} />}

      {showMissing && !completable && (
        <Alert tone="warn">
          <p className="font-medium">{t("activity.missing")}</p>
          <ul className="mt-1 list-disc pl-5">
            {missing.map((f) => (
              <li key={f.id}>{l(f.label)}</li>
            ))}
            {!state.decision && <li>{t("activity.missingDecision")}</li>}
          </ul>
        </Alert>
      )}

      {editable && (
        <div className="no-print flex flex-wrap gap-3">
          {record.status === "draft" ? (
            <Button onClick={() => void setStatus("complete")}>{t("activity.markComplete")}</Button>
          ) : (
            <Button variant="secondary" onClick={() => void setStatus("draft")}>{t("activity.markDraft")}</Button>
          )}
          <ButtonLink variant="secondary" to={path(`/imprimir/${record.id}`)} onClick={() => void flush()}>
            <FileDown className="h-4 w-4" aria-hidden /> {t("activity.exportPdf")}
          </ButtonLink>
          {(isOwner || record.created_by === userId) && (
            <Button variant="danger" onClick={remove}>
              <Trash2 className="h-4 w-4" aria-hidden /> {t("activity.delete")}
            </Button>
          )}
        </div>
      )}

      {(def.nextSteps.length > 0 || children.length > 0) && (
        <section aria-labelledby="journey-h" className="no-print card space-y-4 p-4">
          <h2 id="journey-h" className="text-lg font-semibold">{t("activity.related")}</h2>
          {children.length > 0 && (
            <div>
              <p className="label mb-1">{t("activity.children")}</p>
              <ul className="space-y-1">
                {children.map((c) => (
                  <li key={c.id}>
                    <Link className="link" to={path(recordPath(c.activity_id, c.id))}>
                      {c.activity_id} · {l(getActivity(c.activity_id)?.recordName)} · {c.title || t("activity.untitled")}
                    </Link>{" "}
                    <StatusBadge status={c.status} label={t(`common.status.${c.status}`)} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {canEdit && def.nextSteps.length > 0 && (
            <div>
              <p className="label mb-2">{t("activity.nextSteps")}</p>
              <div className="flex flex-wrap gap-2">
                {def.nextSteps.map((n) => {
                  const target = getActivity(n.activity)!;
                  const linkable = target.parents.includes(def.id);
                  return (
                    <ButtonLink key={n.activity} variant="secondary" to={path(linkable ? `${target.route}?padre=${record.id}` : target.route)} onClick={() => void flush()}>
                      {l(n.label)} <ArrowRight className="h-4 w-4" aria-hidden />
                    </ButtonLink>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      <Comments recordId={record.id} members={members} />
    </article>
  );
}

export default function RecordEditor() {
  const { id, recordId } = useParams();
  const def = getActivity(id ?? "P30");
  const { path } = useI18n();
  if (!def || !recordId) return <Navigate to={path("/")} replace />;
  return <RecordEditorView key={recordId} def={def} recordId={recordId} />;
}
