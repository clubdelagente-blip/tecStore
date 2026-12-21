-- TecStore.OC · Productos nuevos y usados
-- Ejecútalo una vez en Supabase → SQL Editor. Se puede volver a ejecutar sin problema.

alter table public.productos add column if not exists condicion text not null default 'nuevo';
alter table public.productos drop constraint if exists productos_condicion_check;
alter table public.productos add constraint productos_condicion_check check (condicion in ('nuevo', 'usado'));
