-- TecStore.OC · Refuerzos de seguridad
-- Ejecútalo una vez en Supabase → SQL Editor. Se puede volver a ejecutar sin perder datos.

-- ---------- Freno al spam en los formularios públicos ----------
create or replace function public.limitar_envios() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.es_admin() then return new; end if;
  -- Uno a la vez, para que muchos envíos simultáneos no se salten el límite
  perform pg_advisory_xact_lock(hashtext('limitar_envios_' || tg_table_name));
  if tg_table_name = 'retomas' then
    if (select count(*) from public.retomas where creada > now() - interval '1 hour') >= 30 then
      raise exception 'Demasiadas solicitudes. Inténtalo más tarde.';
    end if;
    if (select count(*) from public.retomas
        where creada > now() - interval '1 day'
          and right(regexp_replace(telefono, '\D', '', 'g'), 10) = right(regexp_replace(new.telefono, '\D', '', 'g'), 10)) >= 3 then
      raise exception 'Ya recibimos tus solicitudes de hoy.';
    end if;
  elsif (select count(*) from public.resenas where creada > now() - interval '1 hour') >= 20 then
    raise exception 'Demasiadas reseñas. Inténtalo más tarde.';
  end if;
  return new;
end $$;
revoke all on function public.limitar_envios() from public, anon, authenticated;

create index if not exists retomas_creada on public.retomas (creada desc);
create index if not exists resenas_creada on public.resenas (creada desc);
drop trigger if exists limitar_retomas on public.retomas;
create trigger limitar_retomas before insert on public.retomas for each row execute function public.limitar_envios();
drop trigger if exists limitar_resenas on public.resenas;
create trigger limitar_resenas before insert on public.resenas for each row execute function public.limitar_envios();

-- ---------- Fotos: solo imágenes, máximo 5 MB ----------
update storage.buckets set file_size_limit = 5242880, allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg'] where id = 'fotos';

-- ---------- Revisión: quién es administrador y si todas las tablas están protegidas ----------
select 'administrador' as revision, u.email::text as detalle from public.admins a join auth.users u on u.id = a.user_id
union all
select 'usuario SIN acceso al panel', u.email::text from auth.users u where not exists (select 1 from public.admins a where a.user_id = u.id)
union all
select case when c.relrowsecurity then 'tabla protegida' else 'TABLA SIN PROTEGER' end, c.relname::text
from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
order by 1, 2;
