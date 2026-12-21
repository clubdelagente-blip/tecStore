-- TecStore.OC · Precio por celular en dólares (ahora / antes)
-- Ejecútalo una vez en Supabase → SQL Editor. Se puede volver a ejecutar sin problema.
-- Cada opción de cada producto guarda su precio en dólares; la TRM lo convierte a pesos todos los días.

alter table public.costos add column if not exists antes_pct numeric check (antes_pct is null or (antes_pct >= 0 and antes_pct <= 100));
alter table public.costos add column if not exists precio_usd jsonb not null default '{}';  -- {"256 GB": {"ahora": 1299, "antes": 1399}}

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

revoke all on function public.aplicar_trm(numeric, date) from public, anon;
grant execute on function public.aplicar_trm(numeric, date) to authenticated, service_role;
