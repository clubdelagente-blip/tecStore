-- TecStore.OC · Dar acceso al panel
-- 1. En Supabase → Authentication → Users → "Add user" → "Create new user",
--    escribe tu correo y una contraseña segura (marca "Auto Confirm User").
-- 2. Cambia el correo de abajo por ese mismo correo y ejecuta esta consulta.

insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('CAMBIA-ESTE-CORREO@ejemplo.com')
on conflict do nothing;

-- Debe mostrar tu correo. Si sale vacío, el correo no coincide con el usuario creado.
select u.email from public.admins a join auth.users u on u.id = a.user_id;
