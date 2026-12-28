# Despliegue gratuito 24/7 — Render + Supabase

Esta guía deja **Helios** online las 24 horas **sin pagar nada y sin tarjeta**, usando:
- **Render (Free)** para correr Angular + Laravel desde el `Dockerfile` del repo.
- **Supabase (Free)** para la base de datos PostgreSQL y el almacenamiento persistente de imágenes (S3).

---

## Paso 1: Crear el proyecto en Supabase (Base de datos + Imágenes)

1. Entrá a https://supabase.com y creá una cuenta gratis (podés entrar con GitHub).
2. Hacé clic en **New project**, elegí un nombre (ej. `helios`), poné una **Database Password** segura (guardala a mano) y elegí la región más cercana (ej. `South America (São Paulo)`).
3. Cuando termine de crearse:
   - **Datos de PostgreSQL:** hacé clic arriba en **Connect → Session Pooler** (importante: usá **Session Pooler** en puerto `5432`, que funciona por IPv4 desde Render) y copiá:
     - `DB_HOST` (ej. `aws-0-sa-east-1.pooler.supabase.com`)
     - `DB_PORT` = `5432`
     - `DB_DATABASE` = `postgres`
     - `DB_USERNAME` (ej. `postgres.abcdefghijkl`)
     - `DB_PASSWORD` (la contraseña que elegiste)
   - **Bucket de imágenes:** andá a **Storage → New bucket**, creá un bucket llamado **`helios`** y marcá **Public bucket = ON**.
   - **Claves S3 de Supabase Storage:** andá a **Project Settings → Storage → S3 Access Keys → New access key** y copiá:
     - `AWS_ACCESS_KEY_ID`
     - `AWS_SECRET_ACCESS_KEY`
     - `AWS_DEFAULT_REGION` (la que figura ahí, ej. `sa-east-1`)
     - `AWS_ENDPOINT` (ej. `https://<TU_PROJECT_REF>.supabase.co/storage/v1/s3`)
     - `AWS_URL` = `https://<TU_PROJECT_REF>.supabase.co/storage/v1/object/public/helios`

---

## Paso 2: Generar `APP_KEY` de Laravel

En tu compu, ejecutá una vez dentro de `backend/`:
```powershell
php artisan key:generate --show
```
Copiá el resultado completo (empieza con `base64:...`).

---

## Paso 3: Desplegar en Render (1 clic desde GitHub)

1. Entrá a https://render.com y creá una cuenta gratis con **GitHub**.
2. Hacé clic en **New + → Blueprint**.
3. Seleccioná el repositorio **`campanasq/Helios`** (Render lee automáticamente `render.yaml`).
4. Completá las variables secretas que te pide el formulario:
   - `APP_KEY` → la clave `base64:...` del Paso 2
   - `APP_URL` → `https://helios.onrender.com` *(o la URL que te asigne Render)*
   - `DB_HOST`, `DB_USERNAME`, `DB_PASSWORD` → los del **Session Pooler** de Supabase
   - `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_ENDPOINT`, `AWS_URL` → los de Supabase Storage
   - `SUPERADMIN_EMAIL` y `SUPERADMIN_PASSWORD` → tu correo y contraseña segura de Superadmin
5. Tocá **Apply** y esperá ~5 minutos la primera compilación.

Al terminar, Render corre las migraciones y crea automáticamente tu cuenta **Superadmin** y el mercader inicial **Bram "Colmillo Viejo"**. Cada vez que hagás `git push origin main`, la página se actualiza sola.

> **Nota del plan gratuito de Render:** si nadie entra durante 15 minutos, el servidor entra en reposo y la primera persona que abre la página espera ~30–40 segundos mientras despierta. Tus datos y fotos en Supabase nunca se borran.
