/**
 * Rutas impresas en el libro (US-001 / FR-1). Estas 24 rutas no se pueden cambiar nunca.
 */
export const PRINTED_ROUTES: string[] = [
  ...Array.from({ length: 15 }, (_, i) => `/ej/${String(i + 1).padStart(2, "0")}`),
  "/plan-30-dias",
  ...["04", "05", "06", "07", "09", "10", "11", "14"].map((n) => `/anexo/${n}`),
];

/**
 * Lleva cualquier variante de una ruta a su forma canónica:
 * - quita el prefijo /workbook (cesarhcarpio.com/workbook/...),
 * - quita la barra final,
 * - pasa a minúsculas,
 * - completa el cero de /ej/7 → /ej/07 y /anexo/4 → /anexo/04.
 * Devuelve null si la ruta ya es canónica.
 */
export function canonicalPath(pathname: string): string | null {
  let p = pathname.replace(/\/{2,}/g, "/");
  p = p.toLowerCase();
  p = p.replace(/^\/workbook(?=\/|$)/, "");
  if (p.length > 1) p = p.replace(/\/+$/, "");
  if (p === "") p = "/";
  p = p.replace(/^((?:\/en)?\/(?:ej|anexo))\/(\d)(?=\/|$)/, "$1/0$2");
  p = p.replace(/^((?:\/en)?)\/ej\/p30(?=\/|$)/, "$1/plan-30-dias");
  return p === pathname ? null : p;
}

export function splitLocale(pathname: string): { locale: "es" | "en"; path: string } {
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    return { locale: "en", path: pathname.slice(3) || "/" };
  }
  return { locale: "es", path: pathname };
}

export function withLocale(locale: "es" | "en", path: string): string {
  if (locale === "es") return path;
  return path === "/" ? "/en" : `/en${path}`;
}

/** Rutas de la aplicación (sin prefijo de idioma). La prueba de rutas impresas las usa. */
export const ROUTE_PATTERNS = [
  "/",
  "/entrar",
  "/registro",
  "/recuperar",
  "/nueva-contrasena",
  "/aceptar-terminos",
  "/terminos",
  "/privacidad",
  "/empresa/nueva",
  "/empresas",
  "/equipo",
  "/reporte",
  "/invitacion/:token",
  "/ej/:id",
  "/ej/:id/:recordId",
  "/plan-30-dias",
  "/plan-30-dias/:recordId",
  "/anexo/:nn",
  "/imprimir/:recordId",
] as const;

/** Solo se permite volver a rutas internas (evita redirecciones abiertas). */
export function safeNext(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  return raw;
}
