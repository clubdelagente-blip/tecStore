-- TecStore.OC · Precio anterior (antes / ahora)
-- Ejecútalo una vez en Supabase → SQL Editor. Se puede volver a ejecutar sin problema.
-- Agrega el % de "precio anterior" por producto y hace que la TRM recalcule los dos precios.

alter table public.costos add column if not exists antes_pct numeric check (antes_pct is null or (antes_pct >= 0 and antes_pct <= 100));

create or replace function public.aplicar_trm(p_trm numeric, p_fecha date default current_date) returns int
language plpgsql security definer set search_path = public as $$
declare cfg jsonb; m numeric; a numeric; p record; o jsonb; nuevas jsonb; ccop jsonb; u numeric; pr bigint; n int := 0;
begin
  if not (public.es_admin() or coalesce(auth.role(), '') = 'service_role') then raise exception 'No autorizado'; end if;
  if p_trm is null or p_trm < 1000 or p_trm > 20000 then raise exception 'TRM fuera de rango: %', p_trm; end if;
  cfg := coalesce((select valor from public.config where clave = 'precios'), '{"margen": 15, "redondeo": "10000"}');
  insert into public.config (clave, valor) values ('trm', jsonb_build_object('valor', p_trm, 'fecha', p_fecha, 'actualizado', now()))
  on conflict (clave) do update set valor = excluded.valor;
  for p in
    select pr.id, pr.opciones, co.usd, co.margen, co.antes_pct
    from public.productos pr join public.costos co on co.producto_id = pr.id
    where pr.auto_trm
  loop
    m := coalesce(p.margen, (cfg ->> 'margen')::numeric, 15);
    a := coalesce(p.antes_pct, nullif(cfg ->> 'antes', '')::numeric, 0);
    nuevas := '[]'; ccop := '{}';
    for o in select value from jsonb_array_elements(p.opciones) loop
      u := nullif(p.usd ->> (o ->> 'n'), '')::numeric;
      if u is null or u <= 0 then
        nuevas := nuevas || jsonb_build_array(o);
      else
        pr := public.redondear(u * p_trm * (1 + m / 100), cfg ->> 'redondeo');
        if a > 0 then
          nuevas := nuevas || jsonb_build_array(jsonb_build_object('n', o ->> 'n', 'precio', pr, 'antes', public.redondear(pr * (1 + a / 100), cfg ->> 'redondeo')));
        else
          nuevas := nuevas || jsonb_build_array(jsonb_build_object('n', o ->> 'n', 'precio', pr));
        end if;
        ccop := ccop || jsonb_build_object(o ->> 'n', round(u * p_trm));
      end if;
    end loop;
    update public.productos set opciones = nuevas, updated_at = now() where id = p.id;
    update public.costos set c = c || ccop where producto_id = p.id;
    n := n + 1;
  end loop;
  return n;
end $$;

revoke all on function public.aplicar_trm(numeric, date) from public, anon;
grant execute on function public.aplicar_trm(numeric, date) to authenticated, service_role;
