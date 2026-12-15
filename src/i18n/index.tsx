import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import es from "./es.json";
import en from "./en.json";
import type { Locale, Localized } from "@/activities/types";
import { splitLocale, withLocale } from "@/lib/routes";

export const dictionaries = { es, en } as const;

type Vars = Record<string, string | number>;

function lookup(dict: unknown, key: string): string | undefined {
  let cur: unknown = dict;
  for (const part of key.split(".")) {
    if (cur && typeof cur === "object" && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else return undefined;
  }
  return typeof cur === "string" ? cur : undefined;
}

export function translate(locale: Locale, key: string, vars?: Vars): string {
  const raw = lookup(dictionaries[locale], key) ?? lookup(dictionaries.es, key) ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

interface I18nValue {
  locale: Locale;
  t: (key: string, vars?: Vars) => string;
  /** Texto de una configuración bilingüe (actividades). */
  l: (value: Localized | undefined) => string;
  /** Ruta con el prefijo del idioma actual (/en/... en inglés). */
  path: (p: string) => string;
  /** Ruta equivalente en el otro idioma. */
  otherLocalePath: string;
  formatDate: (d: string | Date | null | undefined) => string;
  formatDateTime: (d: string | Date | null | undefined) => string;
  formatTime: (d: Date) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { locale, path: barePath } = splitLocale(location.pathname);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback((key: string, vars?: Vars) => translate(locale, key, vars), [locale]);
  const value = useMemo<I18nValue>(() => {
    const tag = locale === "es" ? "es" : "en";
    const toDate = (d: string | Date) => (typeof d === "string" ? new Date(d.length === 10 ? `${d}T12:00:00` : d) : d);
    return {
      locale,
      t,
      l: (v) => (v ? v[locale] || v.es : ""),
      path: (p) => withLocale(locale, p),
      otherLocalePath: withLocale(locale === "es" ? "en" : "es", barePath) + location.search,
      formatDate: (d) => (d ? toDate(d).toLocaleDateString(tag, { day: "numeric", month: "short", year: "numeric" }) : ""),
      formatDateTime: (d) =>
        d ? toDate(d).toLocaleString(tag, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "",
      formatTime: (d) => d.toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" }),
    };
  }, [locale, t, barePath, location.search]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n fuera de I18nProvider");
  return ctx;
}
