-- lp01: correo (login alterno) y cambio de contraseña obligatorio
alter table public.lp01 add column if not exists email text;
alter table public.lp01 add column if not exists debe_cambiar_clave boolean not null default false;
create unique index if not exists lp01_email_key on public.lp01 (lower(email)) where email is not null;

update public.lp00
   set descripcion = 'Usuarios administradores del panel /admin (login por usuario o correo). Contraseñas cifradas con bcrypt; cambio obligatorio en el primer ingreso; login propio sin Supabase Auth.',
       updated_at = now()
 where codigo = 'lp01';
