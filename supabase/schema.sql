-- =====================================================================
-- Esquema de la base de datos — App "Países" (PostgreSQL / Supabase)
-- Ejecutar completo en: Supabase → SQL Editor → New query → Run
-- =====================================================================

-- ---------- TABLAS ----------
create table if not exists public.usuarios (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        varchar(100) not null,
  email       varchar(255) not null unique,
  role        varchar(10)  not null default 'MEMBER'
              check (role in ('ADMIN','MEMBER','REVIEWER')),
  status      varchar(10)  not null default 'PENDING'
              check (status in ('ACTIVE','INACTIVE','PENDING','BLOCKED')),
  created_at  timestamptz  not null default now()
);

create table if not exists public.paises (
  id                 uuid primary key default gen_random_uuid(),
  nombre             varchar(100) not null unique,
  presidente         varchar(100),
  continente         varchar(20)  not null
                     check (continente in ('América','Europa','Asia','África','Oceanía','Antártida')),
  nombre_himno       varchar(150),
  num_habitantes     bigint check (num_habitantes >= 0),
  num_departamentos  int    check (num_departamentos >= 0),
  num_municipios     int    check (num_municipios >= 0),
  idioma_ppal        varchar(50),
  num_universidades  int    check (num_universidades >= 0),
  tipo_democracia    varchar(30)
                     check (tipo_democracia in ('Presidencialista','Parlamentaria','Semipresidencialista',
                                                'Monarquía constitucional','Unipartidista','Otra')),
  -- Campos opcionales usados por los sensores
  latitud            double precision check (latitud  between -90  and 90),
  longitud           double precision check (longitud between -180 and 180),
  bandera_url        text,
  created_at         timestamptz not null default now()
);

create index if not exists idx_paises_continente on public.paises (continente);
create index if not exists idx_paises_habitantes on public.paises (num_habitantes);
create index if not exists idx_usuarios_status   on public.usuarios (status);
create index if not exists idx_usuarios_created  on public.usuarios (created_at);

-- ---------- PERFIL AUTOMÁTICO AL REGISTRARSE ----------
-- El rol y el estado llegan en app_metadata solo cuando los envía la función
-- administrativa con la clave de servicio. Se validan y, si faltan o no son
-- válidos, quedan MEMBER / PENDING.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_role   text := coalesce(new.raw_app_meta_data->>'perfil_rol', 'MEMBER');
  v_status text := coalesce(new.raw_app_meta_data->>'perfil_estado', 'PENDING');
begin
  if v_role   not in ('ADMIN','MEMBER','REVIEWER')             then v_role   := 'MEMBER';  end if;
  if v_status not in ('ACTIVE','INACTIVE','PENDING','BLOCKED') then v_status := 'PENDING'; end if;
  insert into public.usuarios (id, name, email, role, status)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)),
    new.email, v_role, v_status
  );
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- AYUDANTE: rol del usuario autenticado (solo si está ACTIVE) ----------
create or replace function public.mi_rol()
returns text language sql stable security definer set search_path = public as $$
  select role from public.usuarios where id = auth.uid() and status = 'ACTIVE'
$$;

-- ---------- SEGURIDAD A NIVEL DE FILA (RLS) ----------
alter table public.usuarios enable row level security;
alter table public.paises   enable row level security;

drop policy if exists usuarios_select on public.usuarios;
create policy usuarios_select on public.usuarios for select to authenticated
  using (id = auth.uid() or public.mi_rol() in ('ADMIN','REVIEWER'));

drop policy if exists usuarios_update on public.usuarios;
create policy usuarios_update on public.usuarios for update to authenticated
  using (public.mi_rol() = 'ADMIN') with check (public.mi_rol() = 'ADMIN');
-- Sin política de INSERT/DELETE: el alta la hace el trigger y el borrado la función de abajo.

drop policy if exists paises_select on public.paises;
create policy paises_select on public.paises for select to authenticated
  using (public.mi_rol() is not null);

drop policy if exists paises_insert on public.paises;
create policy paises_insert on public.paises for insert to authenticated
  with check (public.mi_rol() = 'ADMIN');

drop policy if exists paises_update on public.paises;
create policy paises_update on public.paises for update to authenticated
  using (public.mi_rol() = 'ADMIN') with check (public.mi_rol() = 'ADMIN');

drop policy if exists paises_delete on public.paises;
create policy paises_delete on public.paises for delete to authenticated
  using (public.mi_rol() = 'ADMIN');

-- ---------- PERMISOS DE TABLAS ----------
-- Las tablas nuevas no quedan expuestas a la API por defecto, así que se
-- otorgan permisos explícitos. Las políticas RLS de arriba siguen limitando
-- qué filas puede ver o modificar cada rol.
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.usuarios, public.paises to authenticated;
-- La función de alta usa este rol para fijar el rol y el estado del perfil.
grant select, insert, update, delete on public.usuarios, public.paises to service_role;

-- Si ya ejecutaste este esquema antes, revoca el permiso antiguo de lectura:
--   revoke select on public.paises from anon;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;

-- ---------- ELIMINAR USUARIO (solo ADMIN) ----------
create or replace function public.admin_eliminar_usuario(uid uuid)
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if public.mi_rol() is distinct from 'ADMIN' then
    raise exception 'No autorizado';
  end if;
  if uid = auth.uid() then
    raise exception 'No puedes eliminar tu propia cuenta';
  end if;
  delete from auth.users where id = uid;  -- borra también el perfil (ON DELETE CASCADE)
end; $$;

revoke execute on function public.admin_eliminar_usuario(uuid) from public, anon;
grant  execute on function public.admin_eliminar_usuario(uuid) to authenticated;

-- ---------- PRIMER ADMINISTRADOR ----------
-- 1) Regístrate desde la app (o Authentication → Users → Add user).
-- 2) Ejecuta esto cambiando el correo:
--    update public.usuarios set role = 'ADMIN', status = 'ACTIVE' where email = 'tu_correo@ejemplo.com';
