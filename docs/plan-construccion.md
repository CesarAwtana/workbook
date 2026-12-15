# Plan de construcción: Workbook digital (Lovable + Claude Code)

*Versión 1.0 · 14 de diciembre de 2026 · Basado en `claude/prd-workbook-empresa-que-no-existe.md`*

---

## 1. Supuestos de esta primera versión

- **Alcance (MVP núcleo):** registro, empresa, invitar al equipo, roles (propietario, miembro, consultor), las 16 actividades, las 24 rutas impresas, panel de progreso y reporte. **Fuera por ahora:** pagos Stripe, asistente de IA, histórico de versiones y borrado automático a 30 días. La estructura queda lista para agregarlos.
- **Reporte:** dos piezas. (1) **Reporte de la empresa**: una vista compartida, exportable a PDF, con avance por actividad, decisiones tomadas y pendientes, y embudo de experimentos. (2) **PDF por actividad**: cada ejercicio llenado se exporta con el formato de su plantilla del anexo.
- **Idioma:** se construye en español, pero con todos los textos en archivos de traducción desde el día 1, para agregar inglés sin reescribir.

---

## 2. Quién hace qué

| Herramienta | Le toca | Por qué |
|---|---|---|
| **Lovable** | Pantallas, navegación, diseño visual, formularios base, auth con Supabase, despliegue | Es rápido para UI y para conectar Supabase sin configurar nada a mano |
| **Claude Code** | Configuración de las 16 actividades (campos bilingües desde los docs del libro), motor de formularios, lógica de vínculos y bloqueo del umbral, generación de PDF y reporte, funciones de correo, pruebas de las 24 rutas y del aislamiento entre empresas | Es trabajo de lógica y volumen que conviene escribir y probar en el código |
| **Supabase** | Base de datos, auth (enlace mágico + Google), políticas por fila (RLS), funciones del servidor (edge functions) | Aísla los datos de cada empresa en la base de datos |
| **GitHub** | Puente entre los dos | Lovable sincroniza el repo; Claude Code trabaja sobre el mismo repo |

### Reglas para que Lovable y Claude Code no se pisen

1. Lovable trabaja sobre `main`. Claude Code trabaja siempre en una rama (`feat/...`) y se integra con un pull request.
2. Nunca editar los mismos archivos en paralelo. Mientras Claude Code tiene una rama abierta sobre un módulo, en Lovable no se pide nada sobre ese módulo.
3. **Cambios a la base de datos desde un solo lugar.** Propuesta: el esquema lo escribe Claude Code como migración SQL y se aplica en Supabase (por el chat de Lovable o el SQL editor); Lovable no crea tablas por su cuenta. Verificar en la fase 0 cómo aplica Lovable las migraciones del repo en este proyecto.
4. Después de cada merge, abrir Lovable y confirmar que la sincronización trajo los cambios antes de seguir pidiendo cosas.
5. Un `CLAUDE.md` en el repo con: enlace al PRD, convenciones, estructura de carpetas y estas reglas.

---

## 3. Fases

### Fase 0 · Preparación (1 día)

- [ ] Crear el proyecto en Lovable («Workbook — La empresa que todavía no existe»).
- [ ] Conectar Supabase (decidir: Supabase propio o Lovable Cloud; recomendado Supabase propio, para tener control de RLS, respaldos y migraciones).
- [ ] Conectar GitHub y clonar el repo en Claude Code.
- [ ] Crear `CLAUDE.md` y copiar el PRD a `docs/prd.md`.
- [ ] Decidir el dominio (ver sección 5, pregunta 1).
- [ ] Elegir proveedor de correo transaccional (recomendado: Resend) para restablecimiento de contraseña e invitaciones, y configurarlo como SMTP de Supabase.
- [ ] En Supabase Auth: activar correo + contraseña y Google; permitir entrar sin confirmar el correo; contraseña mínima de 8 caracteres.

**Entregable:** app vacía desplegada, repo sincronizado, Claude Code puede hacer un PR que Lovable recibe.

### Fase 1 · Cuentas, empresas y equipo (Lovable, 3–4 días)

- [ ] Registro e inicio de sesión con correo y contraseña, o con Google; registro pide nombre, correo, contraseña, idioma y aceptación de términos (casilla sin marcar).
- [ ] Entrada inmediata sin confirmar el correo; «Olvidé mi contraseña».
- [ ] Aceptar una invitación exige abrir su enlace con una cuenta del mismo correo invitado.
- [ ] Al registrarse: pantalla «Crea tu empresa» (nombre; por defecto «Mi empresa»).
- [ ] Selector de empresa visible en todas las pantallas (un usuario puede estar en varias).
- [ ] Invitar por correo con rol (miembro o consultor), vencimiento a 7 días, reenviar, cancelar, quitar persona.
- [ ] Contador de los 30 días abiertos (solo visual por ahora).
- **Claude Code en paralelo:** migración del esquema (sección 4) con RLS y la prueba automática de aislamiento entre empresas.

**Entregable:** Cesar crea «Awtana», invita a Daya, ella entra y ve la misma empresa; otra cuenta no puede ver nada de Awtana.

### Fase 2 · Motor de actividades (Claude Code, 4–5 días)

- [ ] `src/activities/*.json`: las 16 actividades (01–15 y P30) con id, capítulo, título, introducción, campos, decisión final y vínculos permitidos, en español e inglés, tomados de `actividades_workbook_para_revision.md`.
- [ ] Componente que dibuja cualquier actividad desde su configuración, en el orden del libro: **Qué registras / Campos / Al terminar decides**.
- [ ] Tipos de campo: texto corto y largo, opción única y múltiple, A/M/B, fecha, persona del equipo, número con unidad, tabla de filas repetibles, vínculo a otro registro.
- [ ] Autoguardado con «Guardado hh:mm», estado borrador / completo, validación de obligatorios y decisión.
- [ ] Vínculos padre–hijo y botón «Siguiente paso» (por ejemplo, Oportunidad → Diseñar experimento).
- [ ] Bloqueo de línea base y umbral en la actividad 07 al marcar «Iniciado», con registro de cambios y motivo.
- **Lovable en paralelo:** diseño visual de la pantalla de actividad (móvil primero), lista de registros por actividad y estados vacíos con el ejemplo de Grupo Delta.

**Entregable:** se puede llenar cualquier actividad, guardarla, completarla con decisión y encadenarla con la siguiente.

### Fase 3 · Rutas del libro y visitantes (Claude Code + Lovable, 2 días)

- [ ] Las 24 rutas: `/ej/01` a `/ej/15`, `/plan-30-dias`, `/anexo/04`, `05`, `06`, `07`, `09`, `10`, `11`, `14`; con y sin barra final, mayúsculas o minúsculas; ruta desconocida → inicio del workbook.
- [ ] Visitante sin cuenta: ve el ejercicio, escribe un borrador local, y al guardar se registra sin perder lo escrito.
- [ ] Prueba automática de las 24 rutas en cada despliegue.
- [ ] Revisar carga en celular (meta: menos de 2 s en 4G).

**Entregable:** escanear cualquier QR del libro abre el ejercicio correcto, con o sin cuenta.

### Fase 4 · Panel y reportes (Claude Code + Lovable, 3–4 días)

- [ ] **Panel de la empresa:** las 16 actividades con estado y número de registros, decisiones pendientes, próximas fechas de revisión, avance del plan de 30 días.
- [ ] **Reporte de la empresa** (`/reporte`): resumen ejecutivo del avance, decisiones tomadas por actividad (quién y cuándo), embudo iniciativas → experimentos → experimentos con decisión → en producción, y experimentos con umbral definido antes de empezar. Todos los miembros lo ven; se exporta a PDF.
- [ ] **PDF por actividad:** cada registro de 04, 05, 06, 07, 09, 10, 11 y 14 se exporta con el formato de su plantilla (A–H), con capítulo y URL del workbook. Plantillas en blanco en `/anexo/NN`.

**Entregable:** el equipo entra al panel y ve en qué va la empresa; el propietario descarga el reporte en PDF.

### Fase 5 · Colaboración y plan guiado (2–3 días)

- [ ] Comentarios por registro con menciones @ y aviso por correo.
- [ ] Plan de 30 días con 4 semanas, día del plan, estado por semana y decisión final (escalar, ajustar o descartar).
- [ ] Revisión de dirección (14) en sus tres tipos; la mensual carga las iniciativas y experimentos de la empresa.
- [ ] Vista de consultor: lista de empresas con experimentos en curso, decisiones pendientes y última actividad.

### Fase 6 · Antes del lanzamiento del libro

- [ ] Política de privacidad y términos (ES/EN), aviso de cookies solo esenciales.
- [ ] Accesibilidad básica (teclado, etiquetas, contraste AA).
- [ ] Prueba con 3–5 lectores reales (Daya primero) escaneando QR desde el libro impreso.

### Después del MVP (versión 2)

Asistente de IA por actividad y revisión de calidad (US-016 a US-019), suscripción USD 9,99 con Stripe, histórico de versiones, métricas de pago, borrado automático a 30 días, inglés completo.

**Estimado del MVP:** 3 a 4 semanas de trabajo efectivo.

---

## 4. Esquema de datos inicial (Supabase)

Un solo modelo genérico de «registro» con los campos en JSON: así las 16 actividades salen de configuración y no necesitan una tabla cada una.

```sql
-- Perfiles
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  locale text not null default 'es' check (locale in ('es','en')),
  accepted_terms_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Empresas (espacios)
create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Mi empresa',
  owner_id uuid not null references profiles(id),
  trial_ends_at timestamptz not null default now() + interval '30 days',
  consultant_can_edit boolean not null default false,
  created_at timestamptz not null default now()
);

-- Membresías
create type member_role as enum ('owner','member','consultant');
create table memberships (
  workspace_id uuid references workspaces on delete cascade,
  user_id uuid references profiles on delete cascade,
  role member_role not null,
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- Invitaciones
create table invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  email text not null,
  role member_role not null check (role <> 'owner'),
  token text not null unique,
  invited_by uuid not null references profiles(id),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  revoked_at timestamptz
);

-- Registros de actividades (01–15, P30)
create table records (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  activity_id text not null,            -- '01'..'15', 'P30'
  parent_id uuid references records on delete set null,
  title text,
  data jsonb not null default '{}',     -- respuestas de los campos
  status text not null default 'draft' check (status in ('draft','complete')),
  decision jsonb,                       -- {value, decided_by, decided_at}
  started_at timestamptz,               -- actividad 07: bloquea línea base y umbral
  locale text not null default 'es',
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Cambios al umbral bloqueado (actividad 07)
create table threshold_changes (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references records on delete cascade,
  field text not null,
  old_value text, new_value text,
  reason text not null,
  changed_by uuid not null references profiles(id),
  changed_at timestamptz not null default now()
);

-- Comentarios
create table comments (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references records on delete cascade,
  author_id uuid not null references profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);
```

**Regla de acceso (RLS):** una función `is_member(workspace_id)` y otra `can_edit(workspace_id)` (propietario y miembro siempre; consultor solo si `consultant_can_edit`). Todas las tablas con `workspace_id` filtran por ellas. Solo el propietario gestiona invitaciones y membresías. La aceptación de una invitación se hace con una función del servidor (`accept_invitation(token)`) que verifica el token, su vigencia y que el correo de la cuenta coincida con el invitado; nunca se valida solo en la pantalla. El SQL completo y vigente (tablas, funciones y RLS) está en `claude/lovable-paso-1-arranque.md`. Claude Code escribe las políticas completas, esa función y la prueba de aislamiento.

---

## 5. Decisiones que necesito antes o durante la fase 0

1. **Dominio.** Lovable publica la app en su propio dominio o en uno personalizado. Propuesta: publicar en `workbook.cesarhcarpio.com` y que `cesarhcarpio.com/workbook/*` redirija con 301 a la ruta equivalente. ¿En qué plataforma está hoy cesarhcarpio.com?
2. **Supabase:** ¿propio (recomendado) o Lovable Cloud?
3. **Rutas cortas para los QR** (`cesarhcarpio.com/w/07`): ¿sí o no? Hay que decidirlo antes de maquetar el libro.
4. **Responsable legal de los datos** (tú o una empresa) para la política de privacidad.

---

## 6. Primer prompt para Lovable (fase 1)

*Reemplazado por la versión completa en `claude/lovable-paso-1-arranque.md` (pasos de Supabase, SQL y prompt de pantallas). Lo que sigue queda como referencia.*

> Crea una aplicación web en español, pensada primero para celular, llamada «Workbook — La empresa que todavía no existe». Es el complemento digital de un libro sobre adopción de IA en empresas. Usa Supabase para autenticación y datos. Todos los textos de la interfaz deben salir de un archivo de traducción (`src/i18n/es.json`), sin texto escrito directo en los componentes.
>
> 1. **Registro e inicio de sesión** con correo y contraseña, y con «Continuar con Google». Al registrarse, pide nombre completo, correo, contraseña (mínimo 8 caracteres), idioma (español o inglés) y una casilla sin marcar para aceptar términos y política de privacidad. El usuario entra de inmediato aunque no haya confirmado su correo; muestra un aviso discreto para confirmarlo y un botón para reenviar la confirmación. Incluye «Olvidé mi contraseña» con restablecimiento por correo.
> 2. **Crear empresa:** después del primer registro, una pantalla pide el nombre de la empresa (por defecto «Mi empresa»). El usuario queda como propietario.
> 3. **Selector de empresa** en la barra superior: un usuario puede pertenecer a varias empresas y cambiar entre ellas.
> 4. **Equipo** (`/equipo`): el propietario invita por correo eligiendo rol «Miembro» o «Consultor». Lista de miembros e invitaciones pendientes, con reenviar, cancelar, cambiar rol y quitar. La invitación vence a los 7 días. Para aceptarla, la persona debe tener su correo confirmado y debe ser el mismo correo al que se envió la invitación; si no lo está, la app le pide confirmarlo primero. Al aceptar, queda en la empresa.
> 5. **Inicio** (`/`): panel vacío con una tarjeta por cada una de las 16 actividades (01 a 15 y Plan de 30 días), cada una con capítulo, título y estado «Sin empezar». Muestra arriba «Te quedan N días de acceso completo».
>
> No crees tablas nuevas en Supabase por tu cuenta: el esquema lo agregaré yo como migración. Usa estas tablas: profiles, workspaces, memberships, invitations. Diseño sobrio y editorial, tipografía legible, buen contraste, botones grandes para el celular.

*(El esquema de la sección 4 se aplica antes de este prompt.)*

---

## 7. Primer encargo para Claude Code (en paralelo con la fase 1)

1. Leer `docs/prd.md` y crear `CLAUDE.md`.
2. En la rama `feat/schema`: migración con el esquema de la sección 4, funciones `is_member` / `can_edit`, todas las políticas RLS y una prueba que confirme que un usuario no ve datos de una empresa donde no es miembro.
3. En la rama `feat/activities-config`: los 16 archivos de configuración de actividades (ES/EN) a partir de `actividades_workbook_para_revision.md`.
