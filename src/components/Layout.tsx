import { Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { clsx } from "clsx";
import { ChevronDown, LogOut } from "lucide-react";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { useWorkspace } from "@/lib/workspace";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { Alert, Spinner } from "./ui";

function WorkspaceSwitcher() {
  const { t, path } = useI18n();
  const { workspaces, active, setActive } = useWorkspace();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!active) return null;
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="flex min-h-11 max-w-[11rem] items-center gap-1 rounded-md px-2 text-sm font-medium hover:bg-paper-deep sm:max-w-xs"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t("nav.workspace")}: ${active.name}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      >
        <span className="truncate">{active.name}</span>
        <ChevronDown className="h-4 w-4 shrink-0" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 z-20 mt-1 w-64 rounded-md border border-paper-line bg-white py-1 shadow-lg">
          {workspaces.map((w) => (
            <button
              key={w.id}
              role="menuitemradio"
              aria-checked={w.id === active.id}
              type="button"
              className={clsx("flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-paper-deep", w.id === active.id && "font-semibold")}
              onClick={() => {
                setActive(w.id);
                setOpen(false);
                navigate(path("/"));
              }}
            >
              <span className="truncate">{w.name}</span>
              <span className="ml-2 text-xs text-ink-mute">{t(`common.role.${w.role}`)}</span>
            </button>
          ))}
          <div className="my-1 border-t border-paper-line" />
          <Link role="menuitem" to={path("/empresas")} className="block px-3 py-2 text-sm hover:bg-paper-deep" onClick={() => setOpen(false)}>
            {t("nav.companies")}
          </Link>
          <Link role="menuitem" to={path("/empresa/nueva")} className="block px-3 py-2 text-sm hover:bg-paper-deep" onClick={() => setOpen(false)}>
            {t("nav.newWorkspace")}
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { t, path, otherLocalePath, locale } = useI18n();
  const { session, profile, signOut } = useAuth();
  const { active } = useWorkspace();
  const navigate = useNavigate();

  const switchLocale = async () => {
    // El contenido escrito ya está guardado (autoguardado o borrador local).
    const next = locale === "es" ? "en" : "es";
    if (session && profile && profile.locale !== next) {
      await supabase.from("profiles").update({ locale: next }).eq("id", session.user.id);
    }
    navigate(otherLocalePath);
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    clsx("whitespace-nowrap rounded-md px-3 py-2 text-sm", isActive ? "bg-paper-deep font-semibold text-ink" : "text-ink-soft hover:text-ink");

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        {t("app.skip")}
      </a>
      <header className="no-print sticky top-0 z-10 border-b border-paper-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2">
          <Link to={path("/")} className="mr-1 flex min-h-11 items-center font-serif text-lg font-semibold">
            {t("app.name")}
          </Link>
          {session && <WorkspaceSwitcher />}
          <div className="ml-auto flex items-center gap-1">
            <button type="button" onClick={switchLocale} className="min-h-11 rounded-md px-3 text-sm font-medium hover:bg-paper-deep" aria-label={`${t("nav.language")}: ${t("nav.switchTo")}`} lang={locale === "es" ? "en" : "es"}>
              {t("nav.switchToShort")}
            </button>
            {session ? (
              <button type="button" onClick={() => signOut().then(() => navigate(path("/")))} className="flex min-h-11 items-center gap-1 rounded-md px-3 text-sm hover:bg-paper-deep" aria-label={t("nav.logout")}>
                <LogOut className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">{t("nav.logout")}</span>
              </button>
            ) : (
              <>
                <Link to={path("/entrar")} className="min-h-11 rounded-md px-3 py-3 text-sm hover:bg-paper-deep">
                  {t("nav.login")}
                </Link>
                <Link to={path("/registro")} className="hidden min-h-11 rounded-md bg-ink px-3 py-3 text-sm text-paper sm:inline-block">
                  {t("nav.register")}
                </Link>
              </>
            )}
          </div>
        </div>
        {session && active && (
          <nav aria-label={t("nav.menu")} className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2">
            <NavLink to={path("/")} end className={navClass}>{t("nav.home")}</NavLink>
            <NavLink to={path("/plan-30-dias")} className={navClass}>{t("nav.plan")}</NavLink>
            <NavLink to={path("/reporte")} className={navClass}>{t("nav.report")}</NavLink>
            <NavLink to={path("/equipo")} className={navClass}>{t("nav.team")}</NavLink>
          </nav>
        )}
      </header>
      {!isSupabaseConfigured && (
        <div className="no-print mx-auto mt-3 w-full max-w-5xl px-4">
          <Alert tone="warn">{t("app.configMissing")}</Alert>
        </div>
      )}
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">
        <Suspense fallback={<Spinner label={t("app.loading")} />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="no-print border-t border-paper-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-4 text-sm text-ink-mute">
          <span>
            {t("app.book")} · {t("app.author")}
          </span>
          <Link to={path("/terminos")} className="hover:text-ink">{t("footer.terms")}</Link>
          <Link to={path("/privacidad")} className="hover:text-ink">{t("footer.privacy")}</Link>
          <a href="https://cesarhcarpio.com" className="hover:text-ink">{t("footer.site")}</a>
        </div>
      </footer>
    </div>
  );
}
