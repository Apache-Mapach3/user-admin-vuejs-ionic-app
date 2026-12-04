# Configuración de Supabase

Guía para dejar la base de datos de **Países** lista desde cero. Los pasos se
hacen una sola vez en el panel de Supabase.

## 1. Crear el proyecto

1. Entra a [supabase.com](https://supabase.com) y crea un proyecto nuevo.
2. Elige una región cercana, por ejemplo `South America (São Paulo)`.
3. Guarda la contraseña de la base de datos en un gestor de contraseñas.
   Esa contraseña no debe ir al repositorio ni al archivo `.env` de la app.

## 2. Ejecutar el esquema SQL

1. Abre **SQL Editor → New query**.
2. Pega el contenido completo de [`schema.sql`](./schema.sql).
3. Pulsa **Run**.
4. En **Table Editor** deben aparecer las tablas `usuarios` y `paises`, ambas
   con la etiqueta **RLS enabled**.

El esquema crea las tablas, las restricciones, el perfil automático al
registrarse, las políticas de seguridad por rol, los permisos de tabla para los
roles `authenticated` y `service_role`, y la función para eliminar usuarios.

> El script es idempotente: puedes volver a ejecutarlo completo si necesitas
> actualizar permisos o políticas sin perder los datos existentes. Después de
> actualizar el repositorio, vuelve a ejecutarlo para aplicar los cambios en
> `handle_new_user()` y en los permisos. Si tu proyecto ya tenía el permiso
> antiguo de `anon`, ejecuta también:
>
> ```sql
> revoke select on public.paises from anon;
> ```

## 3. Configurar el correo de autenticación

1. Ve a **Authentication → Sign In / Providers → Email**.
2. Deja el proveedor habilitado.
3. Desactiva **Confirm email**; la activación de cuentas la hace un
   administrador desde la aplicación.
4. Configura la longitud mínima de contraseña en 8 caracteres.

## 4. Configurar SMTP propio

El recordatorio de contraseña necesita un servidor SMTP propio. El servicio
integrado de Supabase tiene límites muy bajos y solo envía a miembros de la
organización.

1. Ve a **Authentication → Emails → SMTP Settings**.
2. Activa **Enable custom SMTP**.
3. Usa una de estas opciones:

   | Proveedor | Host | Puerto | Usuario | Contraseña |
   |---|---|---|---|---|
   | Brevo | `smtp-relay.brevo.com` | 587 | Cuenta SMTP de Brevo | Clave SMTP de Brevo |
   | Gmail | `smtp.gmail.com` | 587 o 465 | Tu Gmail | Contraseña de aplicación |

   Para Gmail debes tener activa la verificación en dos pasos y crear una
   contraseña de aplicación.

4. Guarda la configuración y envía un correo de prueba desde el panel.

## 5. Personalizar la plantilla de recuperación

1. Ve a **Authentication → Emails → Templates → Reset Password**.
2. Usa este asunto:

   ```text
   Código para restablecer tu contraseña — Países
   ```

3. Usa este cuerpo HTML:

   ```html
   <h2>Restablecer contraseña</h2>
   <p>Tu código de recuperación es:</p>
   <p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
   <p>Ingresa este código en la app. Si no lo solicitaste, ignora este mensaje.</p>
   ```

## 6. Conectar la aplicación

1. Ve a **Project Settings → API** o **API Keys**.
2. Copia la **Project URL** y la clave pública **anon / publishable**.
3. Crea el archivo `.env` en la raíz del proyecto:

   ```env
   VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-publica-anon
   ```

4. No uses la clave `service_role` en la aplicación. Esa clave solo se
   configura como secreto dentro de Supabase para las Edge Functions.

El archivo `.env` está ignorado por Git. El archivo `.env.example` solo
contiene valores de ejemplo.

## 7. Registrar el primer administrador

1. Ve a **Authentication → Users → Add user**.
2. Escribe el correo y la contraseña del administrador.
3. Marca la opción **Auto Confirm User**.
4. Abre **SQL Editor** y ejecuta, cambiando el correo:

   ```sql
   update public.usuarios
   set role = 'ADMIN', status = 'ACTIVE'
   where email = 'tu_correo@ejemplo.com';
   ```

5. Verifica en **Table Editor** que el usuario quedó con rol `ADMIN` y estado
   `ACTIVE`.

## 8. Desplegar la función de creación de usuarios

La función `admin-crear-usuario` se despliega con la CLI de Supabase:

```bash
npx supabase login
npx supabase link --project-ref TU_PROJECT_REF
npx supabase functions deploy admin-crear-usuario
```

Los secretos `SUPABASE_URL`, `SUPABASE_ANON_KEY` y
`SUPABASE_SERVICE_ROLE_KEY` los inyecta Supabase en la función. La clave
`service_role` nunca debe copiarse al código de la app ni al repositorio.

La función acepta orígenes de CORS de una lista blanca. Los valores por defecto
son `capacitor://localhost`, `https://localhost` y `http://localhost:5174`. Si
publicas la app en otro dominio, define el secreto `ALLOWED_ORIGINS` con los
orígenes separados por comas:

```bash
npx supabase secrets set ALLOWED_ORIGINS="https://tu-dominio.com,capacitor://localhost"
```

Cada vez que cambie el código de la función, vuelve a desplegarla. Si cambiaste
`handle_new_user()` en `schema.sql`, ejecuta de nuevo el esquema antes de probar
la creación de usuarios con rol y estado.

## 9. Verificar la conexión

Con `.env` configurado, ejecuta:

```bash
npm run verificar:supabase
```

Debes ver:

```text
✔ REST responde (HTTP 200)
✔ Auth responde
```

El script no imprime las claves ni el contenido de `.env`.

## Seguridad

- Mantén RLS activo en `usuarios` y `paises`.
- No desactives las políticas para “probar rápido”.
- No subas `.env`, contraseñas, claves SMTP ni la clave `service_role`.
- Revisa que `git status` no muestre el archivo `.env` antes de hacer commit.
