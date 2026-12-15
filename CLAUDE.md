# Workbook — La empresa que todavía no existe

Webapp del workbook del libro de César H. Carpio. Especificación: `docs/prd.md`, plan: `docs/plan-construccion.md`, arranque en Lovable y Supabase: `docs/lovable-paso-1-arranque.md`.

## Stack
Vite + React 18 + TypeScript + Tailwind 3 + Supabase (auth, Postgres con RLS, Edge Functions). Es el stack de Lovable: el proyecto se edita en Lovable y en Claude Code sobre el mismo repo.

## Estructura
- `src/activities/*.json` — las 16 actividades (01–15 y P30) como configuración bilingüe. Los formularios se generan desde aquí (`components/FormBody.tsx`, `components/FieldInput.tsx`). **Los campos son provisionales**: revisar contra `actividades_workbook_para_revision.md`.
- `src/i18n/{es,en}.json` — todo texto de la interfaz. Nada de texto escrito directo en componentes.
- `src/lib/progress.ts` — cálculos de progreso (panel, reporte, vista de consultor). El reporte de progreso es la prioridad del producto.
- `src/lib/routes.ts` — las 24 rutas impresas en el libro y su normalización. **Nunca cambiar esas rutas.**
- `supabase/migrations/` — esquema, funciones y RLS. Es la única fuente de cambios a la base de datos.
- `supabase/functions/send-invitation` — correo de invitación (Resend).

## Reglas Lovable + Claude Code
1. Lovable trabaja sobre `main`; Claude Code en ramas y entra por pull request.
2. No editar el mismo módulo en paralelo en Lovable y en Claude Code.
3. Cambios a la base de datos solo como migración SQL en `supabase/migrations/`; Lovable no crea tablas.
4. Después de cada merge, confirmar en Lovable que la sincronización trajo los cambios.

## Comandos
- `npm run dev` · `npm run build` · `npm run typecheck` · `npm run lint`
- `npm test` — pruebas unitarias (rutas, actividades, traducciones, progreso).
- `npm run build && npm run test:routes` — abre las 24 rutas impresas en un navegador.
- `PGUSER=postgres npm run test:rls` — aplica las migraciones en un Postgres local y prueba el aislamiento entre empresas.
