-- TecStore.OC · Base de datos
-- Pega todo este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede volver a ejecutar sin perder datos.

-- ---------- Administradores ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.admins enable row level security;
drop policy if exists "admin se ve a si mismo" on public.admins;
create policy "admin se ve a si mismo" on public.admins for select to authenticated using (user_id = auth.uid());

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

-- ---------- Productos (públicos) ----------
create table if not exists public.productos (
  id text primary key,
  nombre text not null,
  cat text not null default 'iphone',
  etiqueta text not null default '',
  descr text not null default '',
  arte text not null default 'phone',
  foto text not null default '',
  colores jsonb not null default '[]',   -- [{"n":"Negro","h":"#2b2b2d"}]
  opciones jsonb not null default '[]',  -- [{"n":"256 GB","precio":5899000}]
  stock int not null default 0 check (stock >= 0),
  min int not null default 2,
  orden int not null default 0,
  activo boolean not null default true,
  auto_trm boolean not null default false,
  condicion text not null default 'nuevo' check (condicion in ('nuevo', 'usado')),
  updated_at timestamptz not null default now()
);
alter table public.productos enable row level security;
drop policy if exists "todos ven productos activos" on public.productos;
create policy "todos ven productos activos" on public.productos for select to anon, authenticated using (activo or public.es_admin());
drop policy if exists "admin maneja productos" on public.productos;
create policy "admin maneja productos" on public.productos for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---------- Costos (privados) ----------
create table if not exists public.costos (
  producto_id text primary key references public.productos on delete cascade,
  c jsonb not null default '{}',    -- costo en pesos por opción: {"256 GB": 5150000}
  usd jsonb not null default '{}',  -- costo en dólares por opción: {"256 GB": 1100}
  margen numeric,                    -- margen propio del producto (%); vacío = el general
  antes_pct numeric,                 -- % del precio anterior si no hay precio en dólares
  precio_usd jsonb not null default '{}'  -- precio por opción en dólares: {"256 GB": {"ahora": 1299, "antes": 1399}}
);
alter table public.costos enable row level security;
drop policy if exists "admin maneja costos" on public.costos;
create policy "admin maneja costos" on public.costos for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---------- Ventas (privadas) ----------
create table if not exists public.ventas (
  id uuid primary key default gen_random_uuid(),
  ts timestamptz not null default now(),
  fecha date not null default current_date,
  producto_id text,
  producto text not null,
  opcion text not null default '',
  color text not null default '',
  cantidad int not null check (cantidad > 0),
  precio bigint not null check (precio >= 0),
  total bigint not null,
  costo bigint not null default 0,
  ganancia bigint not null,
  metodo text not null default '',
  cliente text not null default '',
  nota text not null default ''
);
create index if not exists ventas_ts on public.ventas (ts desc);
alter table public.ventas enable row level security;
drop policy if exists "admin ve ventas" on public.ventas;
create policy "admin ve ventas" on public.ventas for select to authenticated using (public.es_admin());

-- ---------- Configuración (privada) ----------
create table if not exists public.config (
  clave text primary key,
  valor jsonb not null
);
alter table public.config enable row level security;
drop policy if exists "admin maneja config" on public.config;
create policy "admin maneja config" on public.config for all to authenticated using (public.es_admin()) with check (public.es_admin());
insert into public.config (clave, valor) values ('precios', '{"margen": 15, "redondeo": "10000"}') on conflict do nothing;

-- ---------- Registrar y anular ventas (descuentan y devuelven stock) ----------
create or replace function public.registrar_venta(
  p_producto text, p_opcion text, p_color text, p_cantidad int, p_precio bigint,
  p_metodo text, p_cliente text, p_nota text, p_fecha date
) returns uuid language plpgsql security definer set search_path = public as $$
declare pr public.productos; v_costo bigint; v_id uuid;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  if p_cantidad < 1 then raise exception 'La cantidad debe ser al menos 1'; end if;
  select * into pr from public.productos where id = p_producto for update;
  if not found then raise exception 'Producto no encontrado'; end if;
  if pr.stock < p_cantidad then raise exception 'Solo hay % en stock', pr.stock; end if;
  select coalesce((c ->> p_opcion)::bigint, 0) into v_costo from public.costos where producto_id = p_producto;
  v_costo := coalesce(v_costo, 0);
  insert into public.ventas (fecha, producto_id, producto, opcion, color, cantidad, precio, total, costo, ganancia, metodo, cliente, nota)
  values (coalesce(p_fecha, current_date), pr.id, pr.nombre, coalesce(p_opcion, ''), coalesce(p_color, ''), p_cantidad, p_precio,
          p_cantidad * p_precio, v_costo, p_cantidad * (p_precio - v_costo), coalesce(p_metodo, ''), coalesce(p_cliente, ''), coalesce(p_nota, ''))
  returning id into v_id;
  update public.productos set stock = stock - p_cantidad, updated_at = now() where id = pr.id;
  return v_id;
end $$;

create or replace function public.anular_venta(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v public.ventas;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  delete from public.ventas where id = p_id returning * into v;
  if found and v.producto_id is not null then
    update public.productos set stock = stock + v.cantidad, updated_at = now() where id = v.producto_id;
  end if;
end $$;

-- ---------- Precios automáticos con la TRM ----------
create or replace function public.redondear(v numeric, modo text) returns bigint
language sql immutable as $$
  select case
    when modo = '900' then (ceil((v + 1000) / 100000) * 100000 - 1000)::bigint
    else (ceil(v / greatest(coalesce(nullif(modo, '')::numeric, 1000), 1)) * greatest(coalesce(nullif(modo, '')::numeric, 1000), 1))::bigint
  end
$$;

create or replace function public.aplicar_trm(p_trm numeric, p_fecha date default current_date) returns int
language plpgsql security definer set search_path = public as $$
declare cfg jsonb; red text; m numeric; a numeric; p record; o jsonb; nuevas jsonb; ccop jsonb; u numeric; ah numeric; an numeric; pr bigint; obj jsonb; n int := 0;
begin
  if not (public.es_admin() or coalesce(auth.role(), '') = 'service_role') then raise exception 'No autorizado'; end if;
  if p_trm is null or p_trm < 1000 or p_trm > 20000 then raise exception 'TRM fuera de rango: %', p_trm; end if;
  cfg := coalesce((select valor from public.config where clave = 'precios'), '{"margen": 15, "redondeo": "10000"}');
  red := cfg ->> 'redondeo';
  insert into public.config (clave, valor) values ('trm', jsonb_build_object('valor', p_trm, 'fecha', p_fecha, 'actualizado', now()))
  on conflict (clave) do update set valor = excluded.valor;
  for p in
    select pr.id, pr.opciones, co.usd, co.margen, co.antes_pct, co.precio_usd
    from public.productos pr join public.costos co on co.producto_id = pr.id
    where pr.auto_trm
  loop
    m := coalesce(p.margen, (cfg ->> 'margen')::numeric, 15);
    a := coalesce(p.antes_pct, nullif(cfg ->> 'antes', '')::numeric, 0);
    nuevas := '[]'; ccop := '{}';
    for o in select value from jsonb_array_elements(p.opciones) loop
      u  := nullif(p.usd ->> (o ->> 'n'), '')::numeric;
      ah := nullif(p.precio_usd -> (o ->> 'n') ->> 'ahora', '')::numeric;
      an := nullif(p.precio_usd -> (o ->> 'n') ->> 'antes', '')::numeric;
      if ah > 0 then
        -- Precio propio del celular en dólares
        obj := jsonb_build_object('n', o ->> 'n', 'precio', public.redondear(ah * p_trm, red));
        if an > ah then obj := obj || jsonb_build_object('antes', public.redondear(an * p_trm, red)); end if;
      elsif u > 0 then
        -- Sin precio en dólares: costo × margen
        pr := public.redondear(u * p_trm * (1 + m / 100), red);
        obj := jsonb_build_object('n', o ->> 'n', 'precio', pr);
        if a > 0 then obj := obj || jsonb_build_object('antes', public.redondear(pr * (1 + a / 100), red)); end if;
      else
        obj := o;
      end if;
      nuevas := nuevas || jsonb_build_array(obj);
      if u > 0 then ccop := ccop || jsonb_build_object(o ->> 'n', round(u * p_trm)); end if;
    end loop;
    update public.productos set opciones = nuevas, updated_at = now() where id = p.id;
    update public.costos set c = c || ccop where producto_id = p.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ---------- Fotos de productos ----------
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true) on conflict (id) do nothing;
drop policy if exists "admin sube fotos" on storage.objects;
create policy "admin sube fotos" on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and public.es_admin());
drop policy if exists "admin cambia fotos" on storage.objects;
create policy "admin cambia fotos" on storage.objects for update to authenticated using (bucket_id = 'fotos' and public.es_admin());
drop policy if exists "admin borra fotos" on storage.objects;
create policy "admin borra fotos" on storage.objects for delete to authenticated using (bucket_id = 'fotos' and public.es_admin());

-- ---------- Permisos de acceso para la API ----------
-- Los proyectos nuevos de Supabase no exponen las tablas solos. RLS (arriba) decide qué filas ve cada quien.
grant usage on schema public to anon, authenticated;
grant select on public.productos to anon;
grant select, insert, update, delete on public.productos, public.costos, public.config to authenticated;
grant select on public.ventas, public.admins to authenticated;
revoke all on function public.registrar_venta(text, text, text, integer, bigint, text, text, text, date) from public, anon;
revoke all on function public.anular_venta(uuid) from public, anon;
revoke all on function public.aplicar_trm(numeric, date) from public, anon;
grant execute on function public.registrar_venta(text, text, text, integer, bigint, text, text, text, date) to authenticated;
grant execute on function public.anular_venta(uuid) to authenticated;
grant execute on function public.aplicar_trm(numeric, date) to authenticated, service_role;
grant execute on function public.es_admin() to anon, authenticated;
