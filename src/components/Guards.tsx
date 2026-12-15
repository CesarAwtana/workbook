import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { useWorkspace } from "@/lib/workspace";
import { Spinner } from "./ui";

/** Exige sesión; si no, lleva a /entrar y vuelve aquí al terminar. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, profile, loading } = useAuth();
  const { t, path } = useI18n();
  const location = useLocation();
  if (loading) return <Spinner label={t("app.loading")} />;
  const here = location.pathname + location.search;
  if (!session) return <Navigate to={`${path("/entrar")}?next=${encodeURIComponent(here)}`} replace />;
  if (profile && !profile.accepted_terms_at) return <Navigate to={`${path("/aceptar-terminos")}?next=${encodeURIComponent(here)}`} replace />;
  return <>{children}</>;
}

/** Exige sesión y una empresa activa; si no tiene empresa, lleva a crearla. */
export function RequireWorkspace({ children }: { children: ReactNode }) {
  const { workspaces, loading } = useWorkspace();
  const { t, path } = useI18n();
  const location = useLocation();
  return (
    <RequireAuth>
      {loading ? (
        <Spinner label={t("app.loading")} />
      ) : workspaces.length === 0 ? (
        <Navigate to={`${path("/empresa/nueva")}?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
      ) : (
        children
      )}
    </RequireAuth>
  );
}
