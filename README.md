# Workbook — La empresa que todavía no existe

Workbook digital del libro de César H. Carpio: los ejercicios del libro, las decisiones del equipo y el progreso de la empresa, en español e inglés. Ver `CLAUDE.md` para la estructura y `docs/` para el PRD y el plan.

## Poner en marcha
1. Crea el proyecto de Supabase y aplica `supabase/migrations/` en orden (SQL editor o `supabase db push`).
2. Define `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (ver `.env.example`; Lovable los pone al conectar Supabase).
3. Para las invitaciones por correo: despliega `supabase/functions/send-invitation` y define los secretos `RESEND_API_KEY`, `INVITE_FROM_EMAIL` y `SITE_URL`.
4. `npm install && npm run dev`.

Sin Supabase configurado la app funciona en modo visitante: se ven los ejercicios, se escriben borradores locales y se imprimen las plantillas.
