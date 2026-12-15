import { Navigate, Route, Routes, BrowserRouter, useLocation } from "react-router-dom";
import { lazy, type ReactNode } from "react";
import { I18nProvider, useI18n } from "@/i18n";
import { AuthProvider } from "@/lib/auth";
import { WorkspaceProvider } from "@/lib/workspace";
import { canonicalPath } from "@/lib/routes";
import Layout from "@/components/Layout";
import { RequireAuth, RequireWorkspace } from "@/components/Guards";
import Home from "@/pages/Home";
import ActivityPage from "@/pages/ActivityPage";
import Plan30 from "@/pages/Plan30";

// Lo que no hace falta para abrir un ejercicio desde el QR se carga aparte (meta: < 2 s en 4G).
const RecordEditor = lazy(() => import("@/pages/RecordEditor"));
const Report = lazy(() => import("@/pages/Report"));
const Login = lazy(() => import("@/pages/Auth").then((m) => ({ default: m.Login })));
const Register = lazy(() => import("@/pages/Auth").then((m) => ({ default: m.Register })));
const ForgotPassword = lazy(() => import("@/pages/Auth").then((m) => ({ default: m.ForgotPassword })));
const ResetPassword = lazy(() => import("@/pages/Auth").then((m) => ({ default: m.ResetPassword })));
const AcceptTerms = lazy(() => import("@/pages/Auth").then((m) => ({ default: m.AcceptTerms })));
const AcceptInvitation = lazy(() => import("@/pages/Workspace").then((m) => ({ default: m.AcceptInvitation })));
const Companies = lazy(() => import("@/pages/Workspace").then((m) => ({ default: m.Companies })));
const NewWorkspace = lazy(() => import("@/pages/Workspace").then((m) => ({ default: m.NewWorkspace })));
const Team = lazy(() => import("@/pages/Workspace").then((m) => ({ default: m.Team })));
const Annex = lazy(() => import("@/pages/Print").then((m) => ({ default: m.Annex })));
const PrintRecord = lazy(() => import("@/pages/Print").then((m) => ({ default: m.PrintRecord })));
const Legal = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Legal })));

/** Lleva variantes de las rutas impresas (mayúsculas, barra final, /workbook/...) a su forma canónica. */
function Canonical({ children }: { children: ReactNode }) {
  const location = useLocation();
  const target = canonicalPath(location.pathname);
  if (target) return <Navigate to={target + location.search + location.hash} replace />;
  return <>{children}</>;
}

/** Cualquier ruta desconocida lleva al inicio del workbook, nunca a un error (US-001). */
function NotFound() {
  const { path } = useI18n();
  return <Navigate to={path("/")} replace />;
}

function LocalizedRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="entrar" element={<Login />} />
        <Route path="registro" element={<Register />} />
        <Route path="recuperar" element={<ForgotPassword />} />
        <Route path="nueva-contrasena" element={<ResetPassword />} />
        <Route path="aceptar-terminos" element={<AcceptTerms />} />
        <Route path="terminos" element={<Legal kind="terms" />} />
        <Route path="privacidad" element={<Legal kind="privacy" />} />
        <Route path="empresa/nueva" element={<RequireAuth><NewWorkspace /></RequireAuth>} />
        <Route path="empresas" element={<RequireWorkspace><Companies /></RequireWorkspace>} />
        <Route path="equipo" element={<RequireWorkspace><Team /></RequireWorkspace>} />
        <Route path="reporte" element={<RequireWorkspace><Report /></RequireWorkspace>} />
        <Route path="invitacion/:token" element={<AcceptInvitation />} />
        <Route path="ej/:id" element={<ActivityPage />} />
        <Route path="ej/:id/:recordId" element={<RequireWorkspace><RecordEditor /></RequireWorkspace>} />
        <Route path="plan-30-dias" element={<Plan30 />} />
        <Route path="plan-30-dias/:recordId" element={<RequireWorkspace><RecordEditor /></RequireWorkspace>} />
        <Route path="anexo/:nn" element={<Annex />} />
        <Route path="imprimir/:recordId" element={<RequireWorkspace><PrintRecord /></RequireWorkspace>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Canonical>
        <I18nProvider>
          <AuthProvider>
            <WorkspaceProvider>
              <Routes>
                <Route path="/en/*" element={<LocalizedRoutes />} />
                <Route path="/*" element={<LocalizedRoutes />} />
              </Routes>
            </WorkspaceProvider>
          </AuthProvider>
        </I18nProvider>
      </Canonical>
    </BrowserRouter>
  );
}
