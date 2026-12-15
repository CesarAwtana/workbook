import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { useWorkspace } from "@/lib/workspace";
import { supabase } from "@/integrations/supabase/client";
import { experimentsRunning, lastActivity, pendingDecisions, summary } from "@/lib/progress";
import type { Invitation, Membership, Profile, Role, WorkbookRecord } from "@/lib/types";
import { Alert, Badge, Button, ButtonLink, PageHeader, ProgressBar, Spinner } from "@/components/ui";
import { safeNext } from "@/lib/routes";

export function NewWorkspace() {
  const { t, path } = useI18n();
  const { refresh, setActive } = useWorkspace();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next")) ?? path("/");
  const [name, setName] = useState(t("workspace.defaultName"));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { data, error: err } = await supabase.rpc("create_workspace", { p_name: name });
    if (err || !data) {
      setBusy(false);
      return setError(t("common.error"));
    }
    setActive(data as string);
    await refresh();
    navigate(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-semibold">{t("workspace.newTitle")}</h1>
      <p className="mt-1 text-ink-soft">{t("workspace.newLead")}</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="ws-name" className="label mb-1.5">{t("workspace.name")}</label>
          <input id="ws-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" className="w-full" disabled={busy}>{t("workspace.create")}</Button>
      </form>
    </div>
  );
}

async function sendInvitationEmail(invitationId: string): Promise<boolean> {
  const { error } = await supabase.functions.invoke("send-invitation", {
    body: { invitation_id: invitationId, site_url: window.location.origin },
  });
  return !error;
}

export function Team() {
  const { t, path, formatDate } = useI18n();
  const { session } = useAuth();
  const { active, isOwner, refresh: refreshWs } = useWorkspace();
  const navigate = useNavigate();
  const [members, setMembers] = useState<(Membership & { profile?: Profile })[]>([]);
  const [invites, setInvites] = useState<Invitation[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [notice, setNotice] = useState<{ tone: "ok" | "error" | "warn"; text: string; link?: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    if (!active) return;
    const { data: ms } = await supabase.from("memberships").select("*").eq("workspace_id", active.id).order("created_at");
    const list = (ms ?? []) as Membership[];
    const { data: ps } = await supabase.from("profiles").select("*").in("id", list.map((m) => m.user_id));
    setMembers(list.map((m) => ({ ...m, profile: (ps as Profile[] | null)?.find((p) => p.id === m.user_id) })));
    if (isOwner) {
      const { data: inv } = await supabase
        .from("invitations")
        .select("*")
        .eq("workspace_id", active.id)
        .is("accepted_at", null)
        .is("revoked_at", null)
        .order("created_at", { ascending: false });
      setInvites((inv ?? []) as Invitation[]);
    }
  }, [active, isOwner]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!active || !session) return null;
  const inviteLink = (token: string) => `${window.location.origin}${path(`/invitacion/${token}`)}`;

  const invite = async (e: FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    if (invites.some((i) => i.email.toLowerCase() === clean && new Date(i.expires_at) > new Date())) {
      return setNotice({ tone: "warn", text: t("team.alreadyInvited") });
    }
    const { data, error } = await supabase
      .from("invitations")
      .insert({ workspace_id: active.id, email: clean, role, invited_by: session.user.id })
      .select("*")
      .single();
    if (error || !data) return setNotice({ tone: "error", text: t("common.error") });
    const inv = data as Invitation;
    const ok = await sendInvitationEmail(inv.id);
    setNotice(ok ? { tone: "ok", text: t("team.invited", { email: clean }) } : { tone: "warn", text: t("team.inviteEmailFailed"), link: inviteLink(inv.token) });
    setEmail("");
    void load();
  };

  const resend = async (inv: Invitation) => {
    // Una invitación vencida se renueva por 7 días más al reenviarla.
    if (new Date(inv.expires_at) < new Date()) {
      await supabase.from("invitations").update({ expires_at: new Date(Date.now() + 7 * 86_400_000).toISOString() }).eq("id", inv.id);
    }
    const ok = await sendInvitationEmail(inv.id);
    setNotice(ok ? { tone: "ok", text: t("team.resent") } : { tone: "warn", text: t("team.inviteEmailFailed"), link: inviteLink(inv.token) });
    void load();
  };

  const revoke = async (inv: Invitation) => {
    await supabase.from("invitations").update({ revoked_at: new Date().toISOString() }).eq("id", inv.id);
    void load();
  };

  const changeRole = async (userId: string, r: Role) => {
    await supabase.from("memberships").update({ role: r }).eq("workspace_id", active.id).eq("user_id", userId);
    void load();
  };

  const removeMember = async (m: Membership & { profile?: Profile }) => {
    const isSelf = m.user_id === session.user.id;
    const name = m.profile?.full_name ?? "";
    if (!window.confirm(isSelf ? t("team.leaveConfirm", { name: active.name }) : t("team.removeConfirm", { name }))) return;
    await supabase.from("memberships").delete().eq("workspace_id", active.id).eq("user_id", m.user_id);
    if (isSelf) {
      await refreshWs();
      navigate(path("/"));
    } else void load();
  };

  const toggleConsultants = async (value: boolean) => {
    await supabase.from("workspaces").update({ consultant_can_edit: value }).eq("id", active.id);
    await refreshWs();
  };

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={active.name} title={t("team.title")} />
      {!isOwner && <Alert>{t("team.onlyOwner")}</Alert>}

      <section aria-labelledby="members-h">
        <h2 id="members-h" className="mb-3 text-lg font-semibold">{t("team.members")}</h2>
        <ul className="divide-y divide-paper-line rounded-lg border border-paper-line bg-white">
          {members.map((m) => (
            <li key={m.user_id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium">
                  {m.profile?.full_name ?? "—"} {m.user_id === session.user.id && <span className="text-ink-mute">({t("common.you")})</span>}
                </p>
                <p className="truncate text-sm text-ink-mute">{m.profile?.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isOwner && m.role !== "owner" ? (
                  <>
                    <label className="sr-only" htmlFor={`role-${m.user_id}`}>{t("team.changeRole")}</label>
                    <select id={`role-${m.user_id}`} className="input w-auto py-2" value={m.role} onChange={(e) => void changeRole(m.user_id, e.target.value as Role)}>
                      <option value="member">{t("common.role.member")}</option>
                      <option value="consultant">{t("common.role.consultant")}</option>
                    </select>
                    <Button variant="danger" onClick={() => void removeMember(m)}>{t("team.remove")}</Button>
                  </>
                ) : (
                  <Badge tone={m.role === "owner" ? "accent" : "neutral"}>{t(`common.role.${m.role}`)}</Badge>
                )}
                {!isOwner && m.user_id === session.user.id && (
                  <Button variant="ghost" onClick={() => void removeMember(m)}>{t("team.leave")}</Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {isOwner && (
        <>
          <section aria-labelledby="invite-h" className="card p-5">
            <h2 id="invite-h" className="mb-3 text-lg font-semibold">{t("team.invite")}</h2>
            <form onSubmit={invite} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
              <div>
                <label htmlFor="inv-email" className="label mb-1.5">{t("team.inviteEmail")}</label>
                <input id="inv-email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label htmlFor="inv-role" className="label mb-1.5">{t("team.inviteRole")}</label>
                <select id="inv-role" className="input" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                  <option value="member">{t("common.role.member")}</option>
                  <option value="consultant">{t("common.role.consultant")}</option>
                </select>
              </div>
              <Button type="submit">{t("team.inviteSubmit")}</Button>
            </form>
            {notice && (
              <Alert tone={notice.tone} className="mt-4">
                <p>{notice.text}</p>
                {notice.link && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <code className="break-all rounded bg-white px-2 py-1 text-xs">{notice.link}</code>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        void navigator.clipboard.writeText(notice.link!);
                        setCopied(true);
                      }}
                    >
                      {copied ? t("team.copied") : t("team.copyLink")}
                    </Button>
                  </div>
                )}
              </Alert>
            )}
          </section>

          <section aria-labelledby="pending-h">
            <h2 id="pending-h" className="mb-3 text-lg font-semibold">{t("team.pending")}</h2>
            {invites.length === 0 ? (
              <p className="text-sm text-ink-mute">{t("team.noPending")}</p>
            ) : (
              <ul className="divide-y divide-paper-line rounded-lg border border-paper-line bg-white">
                {invites.map((inv) => {
                  const expired = new Date(inv.expires_at) < new Date();
                  return (
                    <li key={inv.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium">{inv.email}</p>
                        <p className="text-sm text-ink-mute">
                          {t(`common.role.${inv.role}`)} · {expired ? t("team.expired") : t("team.expires", { date: formatDate(inv.expires_at) })}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => void resend(inv)}>{t("team.resend")}</Button>
                        <Button variant="ghost" onClick={() => void revoke(inv)}>{t("team.revoke")}</Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card p-5">
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 h-5 w-5 accent-ink" checked={active.consultant_can_edit} onChange={(e) => void toggleConsultants(e.target.checked)} />
              <span>
                <span className="font-medium">{t("team.consultantCanEdit")}</span>
                <span className="block text-sm text-ink-mute">{t("team.consultantCanEditHelp")}</span>
              </span>
            </label>
          </section>
        </>
      )}
    </div>
  );
}

type InvitationInfo = { workspace_name: string; email: string; role: Role; status: "pending" | "expired" | "revoked" | "accepted" };

export function AcceptInvitation() {
  const { token } = useParams();
  const { t, path } = useI18n();
  const { session, loading, signOut } = useAuth();
  const { refresh, setActive } = useWorkspace();
  const navigate = useNavigate();
  const [info, setInfo] = useState<InvitationInfo | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    supabase.rpc("get_invitation", { p_token: token }).then(({ data }) => {
      const row = Array.isArray(data) ? data[0] : data;
      setInfo((row as InvitationInfo | undefined) ?? null);
    });
  }, [token]);

  if (info === undefined || loading) return <Spinner label={t("app.loading")} />;
  const here = path(`/invitacion/${token}`);

  const join = async () => {
    setBusy(true);
    setError(null);
    const { data, error: err } = await supabase.rpc("accept_invitation", { p_token: token });
    if (err) {
      setBusy(false);
      const m = err.message;
      return setError(m.includes("email_mismatch") ? "mismatch" : m.includes("expired") ? t("invitation.expired") : m.includes("revoked") ? t("invitation.revoked") : m.includes("already_used") ? t("invitation.accepted") : t("common.error"));
    }
    setActive(data as string);
    await refresh();
    navigate(path("/"), { replace: true });
  };

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">{t("invitation.title")}</h1>
      {!info ? (
        <Alert tone="error">{t("invitation.notFound")}</Alert>
      ) : info.status !== "pending" ? (
        <Alert tone="warn">{t(`invitation.${info.status}`)}</Alert>
      ) : (
        <>
          <p className="text-lg">{t("invitation.lead", { workspace: info.workspace_name, role: t(`common.role.${info.role}`).toLowerCase() })}</p>
          <p className="text-sm text-ink-mute">{t("invitation.forEmail", { email: info.email })}</p>
          {error === "mismatch" ? (
            <Alert tone="error">
              <p>{t("invitation.mismatch")}</p>
              <Button variant="secondary" className="mt-2" onClick={() => void signOut()}>{t("invitation.logoutAndRetry")}</Button>
            </Alert>
          ) : (
            error && <Alert tone="error">{error}</Alert>
          )}
          {session ? (
            <Button className="w-full" onClick={join} disabled={busy}>{t("invitation.join")}</Button>
          ) : (
            <div className="flex flex-col gap-3">
              <ButtonLink to={`${path("/registro")}?next=${encodeURIComponent(here)}&email=${encodeURIComponent(info.email)}`}>{t("invitation.registerToJoin")}</ButtonLink>
              <ButtonLink variant="secondary" to={`${path("/entrar")}?next=${encodeURIComponent(here)}&email=${encodeURIComponent(info.email)}`}>{t("invitation.loginToJoin")}</ButtonLink>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Vista de consultor: todas las empresas con su progreso (US-015). */
export function Companies() {
  const { t, path, formatDate } = useI18n();
  const { workspaces, setActive } = useWorkspace();
  const [records, setRecords] = useState<WorkbookRecord[] | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (workspaces.length === 0) return;
    supabase
      .from("records")
      .select("*")
      .in("workspace_id", workspaces.map((w) => w.id))
      .then(({ data }) => setRecords((data ?? []) as WorkbookRecord[]));
  }, [workspaces]);

  return (
    <div className="space-y-6">
      <PageHeader title={t("workspace.companiesTitle")} lead={t("workspace.companiesLead")} />
      {records === null ? (
        <Spinner label={t("app.loading")} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {workspaces.map((w) => {
            const rs = records.filter((r) => r.workspace_id === w.id);
            const s = summary(rs);
            const last = lastActivity(rs);
            return (
              <li key={w.id} className="card flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{w.name}</h2>
                  <Badge>{t(`common.role.${w.role}`)}</Badge>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{t("report.overall")}</span>
                    <span className="tabular-nums">{s.percent}%</span>
                  </div>
                  <ProgressBar value={s.percent} label={`${w.name}: ${t("report.overall")}`} />
                </div>
                <dl className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <dt className="text-ink-mute">{t("workspace.experimentsRunning")}</dt>
                    <dd className="text-lg font-semibold tabular-nums">{experimentsRunning(rs)}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-mute">{t("workspace.pendingDecisions")}</dt>
                    <dd className="text-lg font-semibold tabular-nums">{pendingDecisions(rs).length}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-mute">{t("workspace.lastActivity")}</dt>
                    <dd className="font-medium">{last ? formatDate(last) : t("workspace.never")}</dd>
                  </div>
                </dl>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setActive(w.id);
                    navigate(path("/"));
                  }}
                >
                  {t("workspace.open")}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <Link className="link text-sm" to={path("/empresa/nueva")}>{t("nav.newWorkspace")}</Link>
    </div>
  );
}
