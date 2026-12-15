# Arranque en Lovable — Paso 1

*Workbook de «La empresa que todavía no existe» · 14 de diciembre de 2026 · Complementa `claude/plan-construccion-workbook-lovable.md` (fases 0 y 1)*

Orden: **A** Supabase → **B** Lovable y GitHub → **C** mensaje 1 (base de datos) → **D** mensaje 2 (pantallas) → **E** pruebas.

---

## A. Supabase (15 minutos)

1. Crea un proyecto nuevo en supabase.com: `workbook-empresa-que-no-existe`. Región: la más cercana a tus usuarios (por ejemplo, US East). Guarda la contraseña de la base de datos en tu gestor de contraseñas.
2. **Authentication → Sign In / Providers → Email:**
   - Email: activado.
   - **Confirm email: desactivado** (la persona entra de inmediato desde el QR).
   - Largo mínimo de contraseña: 8.
3. **Authentication → SMTP:** configura un SMTP propio (recomendado Resend). Sin esto, Supabase solo envía unos pocos correos por hora y únicamente a miembros de tu equipo en Supabase, así que el restablecimiento de contraseña no le llegaría a los usuarios reales.
4. **Google:** se puede dejar para el final de esta semana. Necesitas un cliente OAuth en Google Cloud Console (tipo «Aplicación web») con la URL de callback que muestra Supabase en *Providers → Google*. Pega ahí el Client ID y el Secret.
5. **Authentication → URL Configuration:** por ahora pon como *Site URL* la URL de vista previa que te dé Lovable. Agrega también tu dominio final cuando lo tengas.

## B. Lovable y GitHub (10 minutos)

1. Crea el proyecto en Lovable: «Workbook — La empresa que todavía no existe».
2. Conecta Supabase desde la integración de Lovable y elige el proyecto del paso A.
3. Conecta GitHub. Lovable crea el repositorio; ese mismo repo es el que abrirá Claude Code.

## C. Mensaje 1 para Lovable: la base de datos

Pega este mensaje completo. Lovable te mostrará el SQL para aprobarlo antes de aplicarlo. **Revisa que lo aplique tal cual y apruébalo.**

````
Aplica esta migración en Supabase exactamente como está, sin cambiar nombres, columnas ni políticas. No crees otras tablas. Después confirma qué tablas y funciones quedaron creadas.

```sql
-- ========== Tipos ==========
create type public.member_role as enum ('owner','member','consultant');

-- ========== Tablas ==========
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text not null,
  locale text not null default 'es' check (locale in ('es','en')),
  accepted_terms_at timestamptz,          -- null = aún no aceptó (p. ej. entró con Google)
  created_at timestamptz not null default now()
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Mi empresa',
  owner_id uuid not null references public.profiles(id),
  trial_ends_at timestamptz not null default now() + interval '30 days',
  consultant_can_edit boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.memberships (
  workspace_id uuid not null references public.workspaces on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  role public.member_role not null,
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  email text not null,
  role public.member_role not null check (role <> 'owner'),
  token text not null unique default (replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','')),
  invited_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  revoked_at timestamptz
);

create table public.records (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  activity_id text not null check (activity_id in ('01','02','03','04','05','06','07','08','09','10','11','12','13','14','15','P30')),
  parent_id uuid references public.records on delete set null,
  title text,
  data jsonb not null default '{}',
  status text not null default 'draft' check (status in ('draft','complete')),
  decision jsonb,
  started_at timestamptz,
  locale text not null default 'es' check (locale in ('es','en')),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.threshold_changes (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.records on delete cascade,
  field text not null,
  old_value text,
  new_value text,
  reason text not null,
  changed_by uuid not null references public.profiles(id),
  changed_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.records on delete cascade,
  author_id uuid not null references public.profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);

create index on public.memberships (user_id);
create index on public.invitations (workspace_id);
create index on public.records (workspace_id, activity_id);
create index on public.records (parent_id);
create index on public.comments (record_id);

-- ========== updated_at ==========
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

create trigger records_updated_at before update on public.records
for each row execute function public.set_updated_at();

-- ========== Perfil automático al registrarse ==========
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, locale, accepted_terms_at)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'full_name',''), nullif(new.raw_user_meta_data->>'name',''), split_part(new.email,'@',1)),
    case when new.raw_user_meta_data->>'locale' = 'en' then 'en' else 'es' end,
    case when (new.raw_user_meta_data->>'accepted_terms') = 'true' then now() else null end
  );
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ========== Funciones de acceso ==========
create or replace function public.is_member(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships where workspace_id = ws and user_id = auth.uid());
$$;

create or replace function public.is_owner(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships where workspace_id = ws and user_id = auth.uid() and role = 'owner');
$$;

create or replace function public.can_edit(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from memberships m join workspaces w on w.id = m.workspace_id
    where m.workspace_id = ws and m.user_id = auth.uid()
      and (m.role in ('owner','member') or (m.role = 'consultant' and w.consultant_can_edit))
  );
$$;

create or replace function public.shares_workspace(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from memberships a join memberships b on a.workspace_id = b.workspace_id
    where a.user_id = auth.uid() and b.user_id = other
  );
$$;

create or replace function public.record_workspace(rid uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select workspace_id from records where id = rid;
$$;

-- ========== Crear empresa ==========
create or replace function public.create_workspace(p_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare ws uuid;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  insert into workspaces (name, owner_id)
  values (coalesce(nullif(trim(p_name),''), 'Mi empresa'), auth.uid())
  returning id into ws;
  insert into memberships (workspace_id, user_id, role) values (ws, auth.uid(), 'owner');
  return ws;
end; $$;

-- ========== Invitaciones ==========
create or replace function public.get_invitation(p_token text)
returns table (workspace_name text, email text, role public.member_role, status text)
language sql stable security definer set search_path = public as $$
  select w.name, i.email, i.role,
         case when i.revoked_at is not null then 'revoked'
              when i.accepted_at is not null then 'accepted'
              when i.expires_at < now() then 'expired'
              else 'pending' end
  from invitations i join workspaces w on w.id = i.workspace_id
  where i.token = p_token;
$$;

create or replace function public.accept_invitation(p_token text) returns uuid
language plpgsql security definer set search_path = public as $$
declare inv invitations%rowtype; user_email text;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  select * into inv from invitations where token = p_token for update;
  if not found then raise exception 'invitation_not_found'; end if;
  if inv.revoked_at is not null then raise exception 'invitation_revoked'; end if;
  if inv.accepted_at is not null then raise exception 'invitation_already_used'; end if;
  if inv.expires_at < now() then raise exception 'invitation_expired'; end if;
  select email into user_email from auth.users where id = auth.uid();
  if lower(user_email) <> lower(inv.email) then raise exception 'invitation_email_mismatch'; end if;
  insert into memberships (workspace_id, user_id, role)
  values (inv.workspace_id, auth.uid(), inv.role)
  on conflict (workspace_id, user_id) do nothing;
  update invitations set accepted_at = now() where id = inv.id;
  return inv.workspace_id;
end; $$;

-- ========== Seguridad por fila (RLS) ==========
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.memberships enable row level security;
alter table public.invitations enable row level security;
alter table public.records enable row level security;
alter table public.threshold_changes enable row level security;
alter table public.comments enable row level security;

-- profiles
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.shares_workspace(id));
create policy profiles_update on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- workspaces (se crean solo con create_workspace)
create policy workspaces_select on public.workspaces for select using (public.is_member(id));
create policy workspaces_update on public.workspaces for update
  using (public.is_owner(id)) with check (public.is_owner(id));
create policy workspaces_delete on public.workspaces for delete using (public.is_owner(id));

-- memberships (se crean solo con create_workspace y accept_invitation)
create policy memberships_select on public.memberships for select using (public.is_member(workspace_id));
create policy memberships_update on public.memberships for update
  using (public.is_owner(workspace_id) and role <> 'owner')
  with check (public.is_owner(workspace_id) and role <> 'owner');
create policy memberships_delete on public.memberships for delete
  using (role <> 'owner' and (public.is_owner(workspace_id) or user_id = auth.uid()));

-- invitations (solo el propietario)
create policy invitations_owner on public.invitations for all
  using (public.is_owner(workspace_id)) with check (public.is_owner(workspace_id));

-- records
create policy records_select on public.records for select using (public.is_member(workspace_id));
create policy records_insert on public.records for insert
  with check (public.can_edit(workspace_id) and created_by = auth.uid());
create policy records_update on public.records for update
  using (public.can_edit(workspace_id)) with check (public.can_edit(workspace_id));
create policy records_delete on public.records for delete
  using (public.is_owner(workspace_id) or (created_by = auth.uid() and public.can_edit(workspace_id)));

-- threshold_changes
create policy thresholds_select on public.threshold_changes for select
  using (public.is_member(public.record_workspace(record_id)));
create policy thresholds_insert on public.threshold_changes for insert
  with check (public.can_edit(public.record_workspace(record_id)) and changed_by = auth.uid());

-- comments
create policy comments_select on public.comments for select
  using (public.is_member(public.record_workspace(record_id)));
create policy comments_insert on public.comments for insert
  with check (public.is_member(public.record_workspace(record_id)) and author_id = auth.uid());
create policy comments_update on public.comments for update
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy comments_delete on public.comments for delete using (author_id = auth.uid());
```
````

## D. Mensaje 2 para Lovable: pantallas de la fase 1

Mándalo solo cuando el mensaje 1 esté aplicado.

```
Crea la aplicación web «Workbook — La empresa que todavía no existe», el complemento digital de un libro sobre adopción de IA en empresas. Español por defecto, pensada primero para celular. Todos los textos de la interfaz deben salir de archivos de traducción (src/i18n/es.json y src/i18n/en.json, con en.json por ahora igual a es.json); nada de texto escrito directo en los componentes. Diseño sobrio y editorial: tipografía muy legible, buen contraste (WCAG AA), botones grandes, mucho espacio en blanco.

Usa SOLO las tablas y funciones que ya existen en Supabase: profiles, workspaces, memberships, invitations, records, y las funciones create_workspace, get_invitation y accept_invitation. No crees tablas ni cambies políticas. Si algo te falta, pregúntame antes.

1. REGISTRO E INICIO DE SESIÓN (/registro y /entrar)
- Registro con correo y contraseña: nombre completo, correo, contraseña (mínimo 8 caracteres), idioma (Español/English) y una casilla SIN marcar «Acepto los términos de uso y la política de privacidad» (enlaces a /terminos y /privacidad, que por ahora son páginas con un texto provisional). Envía full_name, locale y accepted_terms=true en los metadatos del signUp. La persona entra de inmediato, sin confirmar el correo.
- Botón «Continuar con Google» en ambas pantallas.
- «Olvidé mi contraseña» en /entrar, con pantalla para escribir la nueva contraseña al volver del correo.
- Si el perfil tiene accepted_terms_at vacío (por ejemplo, entró con Google), muestra una pantalla para aceptar los términos antes de seguir y guarda accepted_terms_at.

2. CREAR EMPRESA (/empresa/nueva)
- Si el usuario no pertenece a ninguna empresa, llévalo aquí. Pide el nombre de la empresa (por defecto «Mi empresa») y llama a la función create_workspace. Después ve al inicio.

3. SELECTOR DE EMPRESA
- En la barra superior, el nombre de la empresa activa y un menú para cambiar entre las empresas a las que pertenece y para crear otra. Recuerda la última empresa elegida.

4. EQUIPO (/equipo)
- Lista de miembros con nombre, correo y rol (Propietario, Miembro, Consultor).
- Solo el propietario ve: invitar por correo eligiendo rol Miembro o Consultor; lista de invitaciones pendientes con fecha de vencimiento (7 días) y acciones reenviar y cancelar (cancelar = guardar revoked_at); cambiar el rol de un miembro y quitarlo (con confirmación). El propietario no se puede quitar a sí mismo.
- Interruptor «Los consultores pueden crear y editar registros» (workspaces.consultant_can_edit).
- El envío del correo de invitación se hace con una Edge Function llamada send-invitation que usa el secreto RESEND_API_KEY. El correo dice quién invita, a qué empresa, con qué rol, y trae el enlace /invitacion/{token}. Reenviar vuelve a mandar el mismo enlace.

5. ACEPTAR INVITACIÓN (/invitacion/:token)
- Usa get_invitation para mostrar «{empresa} te invitó como {rol}».
- Si el estado es expired, revoked o accepted, muéstralo con un mensaje claro.
- Si no hay sesión: ofrece registrarse o entrar, con el correo invitado ya escrito, y vuelve a esta página al terminar.
- Con sesión: botón «Unirme» que llama a accept_invitation. Si responde invitation_email_mismatch, explica que la invitación es para otro correo y ofrece cerrar sesión.
- Al aceptar, deja esa empresa como activa y ve al inicio.

6. INICIO (/)
- Arriba: «Te quedan N días de acceso completo», calculado con workspaces.trial_ends_at.
- Una tarjeta por cada actividad, agrupadas por parte del libro, con «Capítulo N», título y el estado «Sin empezar» (por ahora no se abren):
  Parte I: 01 Clasifica tus iniciativas de IA (cap. 1) · 02 Identifica qué está cambiando (cap. 2) · 03 Diagnostica una iniciativa antes de comenzar (cap. 3)
  Parte II: 04 Define el destino en una página (cap. 4) · 05 Dibuja el proceso real (cap. 5) · 06 Prioriza tu cartera de oportunidades (cap. 6)
  Parte III: 07 Diseña tu primer experimento (cap. 7) · 08 Revisa si tu solución está completa (cap. 8) · 09 Evalúa la evidencia de tu experimento (cap. 9) · 10 Escribe la autorización de tu próximo paso (cap. 10)
  Parte IV: 11 Dibuja la transición de un rol (cap. 11) · 12 Registra un aprendizaje para que otros lo usen (cap. 12) · 13 Diseña el plan de transición de un rol (cap. 13) · 14 Haz tu primera revisión de dirección (cap. 14) · Plan de 30 días: Tu primer experimento con evidencia (cap. 14)
  Parte V: 15 Tu próxima reinvención (cap. 15)

7. GENERAL
- Pie de página con enlaces a términos y privacidad.
- Todas las pantallas funcionan desde 360 px de ancho y con teclado.
```

## E. Pruebas antes de seguir

- [ ] Te registras con correo y contraseña, creas «Awtana» y ves las 16 actividades.
- [ ] Invitas a un segundo correo tuyo como Miembro, te llega el correo, lo abres en otro navegador, te registras y te unes.
- [ ] Con una tercera cuenta que no fue invitada, no ves nada de Awtana (ni empresa, ni miembros).
- [ ] Si abres la invitación con una cuenta de otro correo, aparece el mensaje de correo distinto.
- [ ] «Olvidé mi contraseña» te llega y funciona.
- [ ] El propietario cambia el rol y quita a una persona; la persona quitada deja de ver la empresa al recargar.

Cuando todo pase: clonar el repo en Claude Code y empezar la fase 2 (motor de actividades).
