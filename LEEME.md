# TecStore.OC · tecstore.digital

Tienda en línea + panel privado (productos, inventario, ventas y precios con la TRM).

- `docs/`: lo que se publica en internet (GitHub Pages).
  - `index.html`: la tienda que ven los clientes.
  - `panel/`: el panel, con correo y contraseña (`tecstore.digital/panel`).
  - `config.js`: dirección y clave **pública** de Supabase.
- `scripts/trm.mjs` + `.github/workflows/trm.yml`: traen la TRM oficial cada día a las 8:00 a. m. y recalculan precios.
- `supabase/`: archivos SQL para crear la base de datos.

Los datos (productos, inventario, ventas, costos) y las fotos se guardan en Supabase, no en GitHub.

## Puesta en marcha

### Supabase
1. **SQL Editor:** ejecutar `supabase/schema.sql` y luego `supabase/productos-iniciales.sql`.
2. **Authentication → Users → Add user:** crear el usuario del panel (correo + contraseña, "Auto Confirm User").
3. **SQL Editor:** ejecutar `supabase/dar-acceso-admin.sql` con ese correo.
4. **Authentication → Sign In / Providers:** desactivar "Allow new users to sign up".
5. Poner la Project URL y la clave pública (anon / publishable) en `docs/config.js`.

### GitHub
1. Crear un repositorio **público** llamado `tecstore` y subir esta carpeta.
2. **Settings → Pages:** Source "Deploy from a branch", rama `main`, carpeta `/docs`.
3. **Settings → Pages → Custom domain:** `tecstore.digital`, y activar "Enforce HTTPS" cuando aparezca.
4. **Settings → Secrets and variables → Actions:** crear `SUPABASE_URL` y `SUPABASE_SECRET_KEY` (la clave service_role / secret).
5. **Actions → Actualizar precios con la TRM → Run workflow** para probarlo.

### Hostinger (DNS de tecstore.digital)
- Registros **A** para `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- Registro **CNAME** para `www`: `USUARIO.github.io`
- Borrar los registros A o CNAME de "parking" que existan para `@` y `www`.

### Notas
- GitHub desactiva las tareas programadas de repositorios públicos sin actividad en 60 días. La tarea de la TRM guarda `docs/trm.json` cada día para mantenerlo activo; si aun así se desactiva, GitHub avisa por correo y se reactiva desde Actions.

## Seguridad

- El código de la tienda está en `docs/tienda.js` y el del panel en `docs/panel/panel.js`. La página bloquea scripts escritos dentro del HTML.
- Al cambiar uno de esos archivos, sube el número `?v=` en el HTML que lo carga, para que los navegadores no usen la versión vieja.
- `supabase/seguridad.sql`: límites de envíos, límites de fotos y revisión de accesos. Se ejecuta después de los demás SQL.
