import { useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Alert, Button } from "@/components/ui";
import { safeNext } from "@/lib/routes";


function authError(t: (k: string) => string, message: string | undefined): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login")) return t("auth.invalidLogin");
  if (m.includes("rate") || m.includes("too many")) return t("auth.tooManyAttempts");
  if (m.includes("already registered") || m.includes("already exists")) return t("auth.emailTaken");
  if (m.includes("password")) return t("auth.passwordTooShort");
  return t("common.error");
}

function GoogleButton({ next }: { next: string }) {
  const { t } = useI18n();
  return (
    <Button
      variant="secondary"
      className="w-full"
      onClick={() => supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}${next}` } })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9Z"/></svg>
      {t("auth.google")}
    </Button>
  );
}

function Divider() {
  const { t } = useI18n();
  return (
    <div className="my-5 flex items-center gap-3 text-xs uppercase text-ink-mute">
      <span className="h-px flex-1 bg-paper-line" /> {t("auth.or")} <span className="h-px flex-1 bg-paper-line" />
    </div>
  );
}

function AuthShell({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {lead && <p className="mt-1 text-ink-soft">{lead}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

export function Login() {
  const { t, path } = useI18n();
  const { session } = useAuth();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next")) ?? path("/");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (session) return <Navigate to={next} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (err) setError(authError(t, err.message));
    else navigate(next, { replace: true });
  };

  return (
    <AuthShell title={t("auth.loginTitle")}>
      <GoogleButton next={next} />
      <Divider />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="label mb-1.5">{t("auth.email")}</label>
          <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="label mb-1.5">{t("auth.password")}</label>
          <input id="password" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" className="w-full" disabled={busy}>{t("auth.submitLogin")}</Button>
      </form>
      <div className="mt-5 flex flex-col gap-2 text-sm">
        <Link className="link" to={path("/recuperar")}>{t("auth.forgot")}</Link>
        <span>
          {t("auth.noAccount")} <Link className="link" to={`${path("/registro")}?next=${encodeURIComponent(next)}`}>{t("nav.register")}</Link>
        </span>
      </div>
    </AuthShell>
  );
}

export function Register() {
  const { t, path, locale } = useI18n();
  const { session } = useAuth();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next")) ?? path("/");
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: params.get("email") ?? "", password: "", locale, accepted: false });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Tras registrarse: unirse a la invitación o crear la empresa, y volver al ejercicio.
  const afterSignup = next.includes("/invitacion/") ? next : `${path("/empresa/nueva")}?next=${encodeURIComponent(next)}`;
  if (session && !busy) return <Navigate to={afterSignup} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) return setError(t("auth.passwordTooShort"));
    if (!form.accepted) return setError(t("auth.termsRequired"));
    setBusy(true);
    setError(null);
    const { data, error: err } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.fullName, locale: form.locale, accepted_terms: true },
        emailRedirectTo: window.location.origin + path("/"),
      },
    });
    if (err) {
      setBusy(false);
      return setError(authError(t, err.message));
    }
    // Con «Confirm email» desactivado, Supabase devuelve la sesión de inmediato.
    if (data.session) navigate(afterSignup, { replace: true });
    else {
      setBusy(false);
      navigate(`${path("/entrar")}?next=${encodeURIComponent(next)}&email=${encodeURIComponent(form.email)}`);
    }
  };

  const [before, after] = t("auth.acceptTerms").split("{terms}");
  const [middle, end] = (after ?? "").split("{privacy}");

  return (
    <AuthShell title={t("auth.registerTitle")} lead={t("auth.registerLead")}>
      {next.startsWith(path("/ej/")) || next.startsWith("/ej/") ? <Alert className="mb-4">{t("auth.draftKept")}</Alert> : null}
      <GoogleButton next={afterSignup} />
      <Divider />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className="label mb-1.5">{t("auth.fullName")}</label>
          <input id="name" autoComplete="name" required className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </div>
        <div>
          <label htmlFor="email" className="label mb-1.5">{t("auth.email")}</label>
          <input id="email" type="email" autoComplete="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label htmlFor="password" className="label mb-1.5">{t("auth.password")}</label>
          <input id="password" type="password" autoComplete="new-password" minLength={8} required aria-describedby="pw-hint" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <p id="pw-hint" className="help">{t("auth.passwordHint")}</p>
        </div>
        <div>
          <label htmlFor="locale" className="label mb-1.5">{t("auth.locale")}</label>
          <select id="locale" className="input" value={form.locale} onChange={(e) => setForm({ ...form, locale: e.target.value as "es" | "en" })}>
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-ink" checked={form.accepted} onChange={(e) => setForm({ ...form, accepted: e.target.checked })} />
          <span>
            {before}
            <Link className="link" to={path("/terminos")} target="_blank">{t("auth.termsLink")}</Link>
            {middle}
            <Link className="link" to={path("/privacidad")} target="_blank">{t("auth.privacyLink")}</Link>
            {end}
          </span>
        </label>
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" className="w-full" disabled={busy}>{t("auth.submitRegister")}</Button>
      </form>
      <p className="mt-5 text-sm">
        {t("auth.haveAccount")} <Link className="link" to={`${path("/entrar")}?next=${encodeURIComponent(next)}`}>{t("nav.login")}</Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const { t, path } = useI18n();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + path("/nueva-contrasena") });
    setSent(true);
  };
  return (
    <AuthShell title={t("auth.forgotTitle")} lead={t("auth.forgotLead")}>
      {sent ? (
        <Alert tone="ok">{t("auth.forgotSent")}</Alert>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="email" className="label mb-1.5">{t("auth.email")}</label>
            <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">{t("auth.forgotSubmit")}</Button>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPassword() {
  const { t, path } = useI18n();
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setMsg(t("auth.passwordTooShort"));
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setState("error");
      setMsg(authError(t, error.message));
    } else setState("done");
  };
  return (
    <AuthShell title={t("auth.resetTitle")}>
      {state === "done" ? (
        <Alert tone="ok">
          {t("auth.resetDone")} <Link className="link" to={path("/")}>{t("nav.home")}</Link>
        </Alert>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="password" className="label mb-1.5">{t("auth.password")}</label>
            <input id="password" type="password" autoComplete="new-password" minLength={8} required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="help">{t("auth.passwordHint")}</p>
          </div>
          {msg && <Alert tone="error">{msg}</Alert>}
          <Button type="submit" className="w-full">{t("auth.resetSubmit")}</Button>
        </form>
      )}
    </AuthShell>
  );
}

export function AcceptTerms() {
  const { t, path } = useI18n();
  const { session, refreshProfile } = useAuth();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next")) ?? path("/");
  const [accepted, setAccepted] = useState(false);
  const navigate = useNavigate();
  if (!session) return <Navigate to={path("/entrar")} replace />;
  const submit = async () => {
    await supabase.from("profiles").update({ accepted_terms_at: new Date().toISOString() }).eq("id", session.user.id);
    await refreshProfile();
    navigate(next, { replace: true });
  };
  const [before, after] = t("auth.acceptTerms").split("{terms}");
  const [middle, end] = (after ?? "").split("{privacy}");
  return (
    <AuthShell title={t("auth.acceptTitle")} lead={t("auth.acceptLead")}>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 h-4 w-4 accent-ink" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
        <span>
          {before}
          <Link className="link" to={path("/terminos")} target="_blank">{t("auth.termsLink")}</Link>
          {middle}
          <Link className="link" to={path("/privacidad")} target="_blank">{t("auth.privacyLink")}</Link>
          {end}
        </span>
      </label>
      <Button className="mt-5 w-full" disabled={!accepted} onClick={submit}>{t("common.continue")}</Button>
    </AuthShell>
  );
}
