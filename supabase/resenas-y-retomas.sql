-- TecStore.OC · Reseñas y Plan Retoma
-- Ejecútalo una vez en Supabase → SQL Editor (después de schema.sql). Se puede volver a ejecutar sin problema.

-- ---------- Reseñas ----------
-- Cualquiera puede enviar una reseña, pero solo se ve en la tienda cuando el administrador la aprueba.
create table if not exists public.resenas (
  id uuid primary key default gen_random_uuid(),
  creada timestamptz not null default now(),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 60),
  estrellas int not null check (estrellas between 1 and 5),
  texto text not null check (char_length(btrim(texto)) between 10 and 600),
  producto text check (producto is null or char_length(producto) <= 80),
  aprobada boolean not null default false
);
alter table public.resenas enable row level security;
drop policy if exists "ver resenas aprobadas" on public.resenas;
create policy "ver resenas aprobadas" on public.resenas for select to anon, authenticated using (aprobada or public.es_admin());
drop policy if exists "enviar resena" on public.resenas;
create policy "enviar resena" on public.resenas for insert to anon, authenticated with check (aprobada = false);
drop policy if exists "admin edita resenas" on public.resenas;
create policy "admin edita resenas" on public.resenas for update to authenticated using (public.es_admin()) with check (public.es_admin());
drop policy if exists "admin borra resenas" on public.resenas;
create policy "admin borra resenas" on public.resenas for delete to authenticated using (public.es_admin());

-- ---------- Plan Retoma (postulaciones) ----------
-- Cualquiera puede postular su iPhone; solo el administrador ve las postulaciones.
create table if not exists public.retomas (
  id uuid primary key default gen_random_uuid(),
  creada timestamptz not null default now(),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 60),
  telefono text not null check (telefono ~ '^[0-9 +()-]{7,20}$'),
  modelo text not null check (char_length(modelo) between 2 and 60),
  capacidad text check (capacidad is null or char_length(capacidad) <= 20),
  bateria int check (bateria is null or bateria between 0 and 100),
  estado text check (estado is null or char_length(estado) <= 40),
  detalles text check (detalles is null or char_length(detalles) <= 500),
  interes text check (interes is null or char_length(interes) <= 80),
  gestion text not null default 'nueva' check (gestion in ('nueva','contactado','cerrada','descartada')),
  oferta bigint check (oferta is null or oferta >= 0),
  nota text check (nota is null or char_length(nota) <= 500)
);
alter table public.retomas enable row level security;
drop policy if exists "postular retoma" on public.retomas;
create policy "postular retoma" on public.retomas for insert to anon, authenticated
  with check (gestion = 'nueva' and oferta is null and nota is null);
drop policy if exists "admin ve retomas" on public.retomas;
create policy "admin ve retomas" on public.retomas for select to authenticated using (public.es_admin());
drop policy if exists "admin edita retomas" on public.retomas;
create policy "admin edita retomas" on public.retomas for update to authenticated using (public.es_admin()) with check (public.es_admin());
drop policy if exists "admin borra retomas" on public.retomas;
create policy "admin borra retomas" on public.retomas for delete to authenticated using (public.es_admin());

-- ---------- Permisos para la API ----------
-- Los visitantes solo pueden escribir estas columnas: no pueden auto-aprobarse ni ponerse oferta.
revoke all on public.resenas, public.retomas from anon, authenticated;
grant select on public.resenas to anon, authenticated;
grant insert (nombre, estrellas, texto, producto) on public.resenas to anon, authenticated;
grant update (aprobada) on public.resenas to authenticated;
grant delete on public.resenas to authenticated;
grant insert (nombre, telefono, modelo, capacidad, bateria, estado, detalles, interes) on public.retomas to anon, authenticated;
grant select, delete on public.retomas to authenticated;
grant update (gestion, oferta, nota) on public.retomas to authenticated;
