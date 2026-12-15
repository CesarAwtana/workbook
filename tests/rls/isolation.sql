-- Prueba de aislamiento entre empresas (FR-7, US-015) y de reglas de permisos.
-- Se ejecuta con tests/rls/run.sh. Cualquier fallo aborta con un error.
\set ON_ERROR_STOP on

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'cesar@example.com', '{"full_name":"César","accepted_terms":"true"}'),
  ('00000000-0000-0000-0000-00000000000b', 'daya@example.com', '{"full_name":"Daya","accepted_terms":"true","locale":"en"}'),
  ('00000000-0000-0000-0000-00000000000c', 'mallory@example.com', '{"full_name":"Mallory"}'),
  ('00000000-0000-0000-0000-00000000000d', 'consultor@example.com', '{"full_name":"Consultor"}');

create or replace function pg_temp.assert(cond boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(cond, false) then raise exception 'FALLÓ: %', msg; end if; end $$;
create or replace function pg_temp.as_user(uid text) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', uid, false); end $$;

-- Perfiles automáticos
select pg_temp.assert((select count(*) = 4 from public.profiles), 'se crea un perfil por usuario');
select pg_temp.assert((select locale = 'en' from public.profiles where email = 'daya@example.com'), 'locale del registro');
select pg_temp.assert((select accepted_terms_at is null from public.profiles where email = 'mallory@example.com'), 'sin aceptar términos queda null');

set role authenticated;

-- César crea Awtana y un registro
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
create temp table ctx as select public.create_workspace('Awtana') as ws;
grant select on ctx to authenticated;
insert into public.records (workspace_id, activity_id, title, created_by)
  select ws, '01', 'Iniciativa secreta', auth.uid() from ctx;
insert into public.invitations (workspace_id, email, role, invited_by)
  select ws, 'daya@example.com', 'member', auth.uid() from ctx;
insert into public.invitations (workspace_id, email, role, invited_by)
  select ws, 'consultor@example.com', 'consultant', auth.uid() from ctx;
select pg_temp.assert((select count(*) = 1 from public.records), 'el propietario ve su registro');

-- Mallory: no ve nada de Awtana
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.assert((select count(*) = 0 from public.workspaces), 'extraño no ve empresas');
select pg_temp.assert((select count(*) = 0 from public.records), 'extraño no ve registros');
select pg_temp.assert((select count(*) = 0 from public.memberships), 'extraño no ve membresías');
select pg_temp.assert((select count(*) = 0 from public.invitations), 'extraño no ve invitaciones');
select pg_temp.assert((select count(*) = 1 from public.profiles), 'extraño solo ve su perfil');

do $$ begin
  insert into public.records (workspace_id, activity_id, created_by)
    select ws, '01', auth.uid() from ctx;
  raise exception 'FALLÓ: extraño pudo insertar';
exception when insufficient_privilege then null; end $$;

-- Mallory intenta usar la invitación de Daya
do $$ declare t text; begin
  reset role;
  select token into t from public.invitations where email = 'daya@example.com';
  set role authenticated;
  perform public.accept_invitation(t);
  raise exception 'FALLÓ: aceptó invitación de otro correo';
exception when raise_exception then
  if sqlerrm <> 'invitation_email_mismatch' then raise; end if;
end $$;

-- Daya acepta su invitación y ve Awtana
reset role;
create temp table tok as select email, token from public.invitations;
grant select on tok to authenticated;
set role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select public.accept_invitation((select token from tok where email = 'daya@example.com'));
select pg_temp.assert((select count(*) = 1 from public.records), 'miembro ve registros');
select pg_temp.assert((select count(*) = 2 from public.profiles), 'miembro ve perfiles de su empresa');
select pg_temp.assert((select count(*) = 0 from public.invitations), 'miembro no ve invitaciones');
insert into public.records (workspace_id, activity_id, title, created_by)
  select ws, '02', 'Mapa de Daya', auth.uid() from ctx;
-- Un miembro no puede ascenderse a propietario
update public.memberships set role = 'owner' where user_id = auth.uid();
reset role;
select pg_temp.assert((select role = 'member' from public.memberships where user_id = '00000000-0000-0000-0000-00000000000b'), 'miembro no cambia su rol');
set role authenticated;

-- Consultor: ve, pero no edita hasta que el propietario lo habilita
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select public.accept_invitation((select token from tok where email = 'consultor@example.com'));
select pg_temp.assert((select count(*) = 2 from public.records), 'consultor ve registros');
do $$ begin
  insert into public.records (workspace_id, activity_id, created_by) select ws, '03', auth.uid() from ctx;
  raise exception 'FALLÓ: consultor creó registro sin permiso';
exception when insufficient_privilege then null; end $$;
update public.workspaces set name = 'Hackeado';
select pg_temp.assert((select name = 'Awtana' from public.workspaces), 'consultor no renombra la empresa');

select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
update public.workspaces set consultant_can_edit = true;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
insert into public.records (workspace_id, activity_id, created_by) select ws, '03', auth.uid() from ctx;
select pg_temp.assert((select count(*) = 3 from public.records), 'consultor habilitado crea registros');

-- El propietario quita a Daya: deja de ver la empresa
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
delete from public.memberships where user_id = '00000000-0000-0000-0000-00000000000b';
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.assert((select count(*) = 0 from public.records), 'miembro quitado no ve registros');
select pg_temp.assert((select count(*) = 0 from public.workspaces), 'miembro quitado no ve la empresa');

-- Umbral bloqueado del experimento (actividad 07)
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
create temp table exp as
  with r as (
    insert into public.records (workspace_id, activity_id, created_by, data, started_at)
    select ws, '07', auth.uid(), '{"baseline":{"value":10,"unit":"h"},"threshold":{"value":5,"unit":"h"}}', now() from ctx
    returning id)
  select id from r;
do $$ begin
  update public.records set data = jsonb_set(data, '{threshold}', '{"value":8,"unit":"h"}') where id = (select id from exp);
  raise exception 'FALLÓ: se cambió el umbral sin motivo';
exception when raise_exception then
  if sqlerrm <> 'threshold_locked' then raise; end if;
end $$;
insert into public.threshold_changes (record_id, field, old_value, new_value, reason, changed_by)
  select id, 'threshold', '{"value":5,"unit":"h"}', '{"value":8,"unit":"h"}', 'Error de medición inicial', auth.uid() from exp;
update public.records set data = jsonb_set(data, '{threshold}', '{"value":8,"unit":"h"}') where id = (select id from exp);
select pg_temp.assert((select (data->'threshold'->>'value')::int = 8 from public.records where id = (select id from exp)), 'cambio con motivo se aplica');
-- Cambiar otros campos sigue permitido
update public.records set data = data || '{"hypothesis":"x"}' where id = (select id from exp);

reset role;
\echo 'OK: todas las pruebas de aislamiento y permisos pasaron'
