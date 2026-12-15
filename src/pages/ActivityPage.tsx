import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { getActivity, type ActivityDef } from "@/activities";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { useWorkspace } from "@/lib/workspace";
import { clearDraft, hasContent, readDraft, writeDraft } from "@/lib/drafts";
import { createRecord, recordPath, useWorkspaceRecords } from "@/lib/records";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { ActivityHeader, ExampleBox } from "@/components/ActivityHeader";
import { FormBody, type FormState } from "@/components/FormBody";
import { Alert, Button, ButtonLink, Spinner, StatusBadge } from "@/components/ui";

function VisitorForm({ def }: { def: ActivityDef }) {
  const { t, path } = useI18n();
  const { session } = useAuth();
  const [state, setState] = useState<FormState>(() => {
    const d = readDraft(def.id);
    return { title: d?.title ?? "", data: d?.data ?? {}, decision: d?.decision ?? null };
  });
  const [savedLocally, setSavedLocally] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    writeDraft({ activityId: def.id, ...state, updatedAt: new Date().toISOString() });
    setSavedLocally(true);
  }, [def.id, state]);

  const next = encodeURIComponent(path(def.route));
  const saveHref = session ? `${path("/empresa/nueva")}?next=${next}` : `${path("/registro")}?next=${next}`;

  return (
    <div className="space-y-6">
      <Alert>{t("activity.visitorLead")}</Alert>
      <ExampleBox def={def} />
      <FormBody def={def} state={state} onChange={(p) => setState((s) => ({ ...s, ...p }))} idPrefix={`v${def.id}`} members={[]} linkable={[]} />
      <div className="no-print sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-paper-line bg-paper/95 px-4 py-3 backdrop-blur">
        <ButtonLink to={saveHref}>{t("activity.visitorSave")}</ButtonLink>
        {!session && (
          <Link to={`${path("/entrar")}?next=${next}`} className="text-sm link">
            {t("auth.haveAccount")} {t("nav.login")}
          </Link>
        )}
        {savedLocally && <span className="text-sm text-ink-mute" role="status">{t("activity.visitorDraftSaved")}</span>}
      </div>
    </div>
  );
}

function RecordList({ def }: { def: ActivityDef }) {
  const { t, l, path, formatDateTime, locale } = useI18n();
  const { session } = useAuth();
  const { active, canEdit } = useWorkspace();
  const { records, loading } = useWorkspaceRecords(active?.id);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const importing = useRef(false);

  const mine = useMemo(() => records.filter((r) => r.activity_id === def.id), [records, def.id]);

  const create = async (parentId?: string | null, fromDraft = false) => {
    if (!active || !session) return;
    setBusy(true);
    setError(null);
    try {
      const d = fromDraft ? readDraft(def.id) : null;
      const rec = await createRecord({
        workspaceId: active.id,
        userId: session.user.id,
        activityId: def.id,
        locale,
        parentId,
        title: d?.title,
        data: d?.data,
        decision: d?.decision,
      });
      if (fromDraft) clearDraft(def.id);
      navigate(path(recordPath(def.id, rec.id)), { replace: fromDraft });
    } catch {
      setError(t("common.error"));
      setBusy(false);
    }
  };

  // Borrador de visitante: se guarda en la empresa al volver del registro (US-004).
  useEffect(() => {
    if (importing.current || !active || !canEdit) return;
    if (hasContent(readDraft(def.id))) {
      importing.current = true;
      void create(null, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id, canEdit, def.id]);

  // /ej/07?padre=<id> crea el registro ya vinculado (botón «Siguiente paso»).
  useEffect(() => {
    const parent = params.get("padre");
    if (parent && active && canEdit && !importing.current) {
      importing.current = true;
      void create(parent);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, active?.id, canEdit]);

  if (importing.current && busy) return <Spinner label={t("activity.importingDraft")} />;

  return (
    <div className="space-y-6">
      <p className="max-w-prose text-ink">{l(def.intro)}</p>
      {error && <Alert tone="error">{error}</Alert>}
      {canEdit && (
        <Button onClick={() => create(null)} disabled={busy}>
          <Plus className="h-4 w-4" aria-hidden /> {t("activity.new")}
        </Button>
      )}
      <section aria-labelledby="records-h">
        <h2 id="records-h" className="mb-3 text-lg font-semibold">{t("activity.records")}</h2>
        {loading ? (
          <Spinner label={t("app.loading")} />
        ) : mine.length === 0 ? (
          <div className="space-y-3">
            <p className="text-ink-mute">{t("activity.noRecords")}</p>
            <ExampleBox def={def} />
          </div>
        ) : (
          <ul className="divide-y divide-paper-line rounded-lg border border-paper-line bg-white">
            {mine.map((r) => (
              <li key={r.id}>
                <Link to={path(recordPath(def.id, r.id))} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 hover:bg-paper">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{r.title || t("activity.untitled")}</span>
                    <span className="block text-xs text-ink-mute">{t("activity.updatedAt", { date: formatDateTime(r.updated_at) })}</span>
                  </span>
                  <StatusBadge status={r.status} label={t(`common.status.${r.status}`)} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function ActivityPage() {
  const { id } = useParams();
  const def = getActivity(id);
  const { t, path } = useI18n();
  const { session, loading } = useAuth();
  const { workspaces, loading: wsLoading } = useWorkspace();

  if (!def || def.id === "P30") return <Navigate to={path(def ? "/plan-30-dias" : "/")} replace />;
  const loggedIn = isSupabaseConfigured && !!session;

  return (
    <article>
      <ActivityHeader def={def} />
      {loading || (loggedIn && wsLoading) ? (
        <Spinner label={t("app.loading")} />
      ) : loggedIn && workspaces.length > 0 ? (
        <RecordList def={def} />
      ) : (
        <VisitorForm def={def} />
      )}
    </article>
  );
}
