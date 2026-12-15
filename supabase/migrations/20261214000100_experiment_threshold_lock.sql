-- Actividad 07 (US-009 / FR-13): una vez iniciado el experimento, la línea base
-- y el umbral mínimo de éxito solo cambian si antes se registró el cambio con
-- motivo en threshold_changes. La regla vive en la base de datos, no solo en la pantalla.

create or replace function public.guard_experiment_threshold() returns trigger
language plpgsql set search_path = public as $$
declare f text;
begin
  if new.activity_id <> '07' or old.started_at is null then
    return new;
  end if;
  if new.started_at is null then
    raise exception 'experiment_already_started';
  end if;
  foreach f in array array['baseline', 'threshold'] loop
    if (old.data -> f) is distinct from (new.data -> f) then
      if not exists (
        select 1 from threshold_changes tc
        where tc.record_id = new.id
          and tc.field = f
          and tc.changed_by = auth.uid()
          and tc.changed_at > now() - interval '10 minutes'
          and tc.new_value::jsonb is not distinct from (new.data -> f)
      ) then
        raise exception 'threshold_locked';
      end if;
    end if;
  end loop;
  return new;
end; $$;

create trigger records_guard_threshold before update on public.records
for each row execute function public.guard_experiment_threshold();
