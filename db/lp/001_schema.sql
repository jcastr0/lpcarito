-- lpcarito — esquema base (prefijo lp, Supabase compartido: NO tocar vx* ni feria_*)
-- Idempotente: se puede ejecutar varias veces.

create extension if not exists pgcrypto;

-- lp00: nomenclaturas (registro de tablas del sistema)
create table if not exists public.lp00 (
  id          bigint generated always as identity primary key,
  codigo      text not null unique,
  nombre      text not null,
  descripcion text not null,
  modulo      text not null,
  orden       int  not null default 0,
  activa      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- lp01: usuarios administradores del panel (login propio, sin Supabase Auth)
create table if not exists public.lp01 (
  id                uuid primary key default gen_random_uuid(),
  usuario           text not null unique check (usuario = lower(usuario)),
  nombre            text not null,
  password_hash     text not null,
  activo            boolean not null default true,
  intentos_fallidos int not null default 0,
  bloqueado_hasta   timestamptz,
  ultimo_acceso     timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- lp02: encuestas
create table if not exists public.lp02 (
  id          uuid primary key default gen_random_uuid(),
  codigo      text not null unique,
  slug        text not null unique,
  titulo      text not null,
  descripcion text,
  contenido   jsonb not null default '{}'::jsonb,
  estado      text not null default 'borrador' check (estado in ('borrador','abierta','cerrada')),
  created_by  uuid references public.lp01(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- lp03: preguntas de cada encuesta
create table if not exists public.lp03 (
  id           uuid primary key default gen_random_uuid(),
  encuesta_id  uuid not null references public.lp02(id) on delete cascade,
  orden        int  not null,
  seccion      text not null,
  codigo       text not null,
  tipo         text not null check (tipo in ('unica','multiple','likert','abierta','contacto')),
  enunciado    text not null,
  ayuda        text,
  opciones     jsonb not null default '[]'::jsonb,
  obligatoria  boolean not null default false,
  permite_otro boolean not null default false,
  config       jsonb not null default '{}'::jsonb,
  unique (encuesta_id, codigo)
);
create index if not exists lp03_encuesta_idx on public.lp03 (encuesta_id, orden);

-- lp04: respuestas
create table if not exists public.lp04 (
  id                uuid primary key default gen_random_uuid(),
  encuesta_id       uuid not null references public.lp02(id) on delete cascade,
  datos             jsonb not null,
  autoriza_contacto boolean,
  user_agent        text,
  created_at        timestamptz not null default now()
);
create index if not exists lp04_encuesta_idx on public.lp04 (encuesta_id, created_at desc);

-- RLS activado y SIN políticas: la clave anon no puede leer ni escribir. Solo service role (servidor).
alter table public.lp00 enable row level security;
alter table public.lp01 enable row level security;
alter table public.lp02 enable row level security;
alter table public.lp03 enable row level security;
alter table public.lp04 enable row level security;

insert into public.lp00 (codigo, nombre, descripcion, modulo, orden) values
  ('lp00','nomenclaturas','Aquí se guardan las descripciones de las tablas del sistema: código, nombre real y para qué sirve cada una.','Sistema',0),
  ('lp01','usuarios','Usuarios administradores del panel /admin. Contraseñas cifradas con bcrypt; login propio sin Supabase Auth.','Seguridad',1),
  ('lp02','encuestas','Cada encuesta: código, enlace (slug), textos de la página y estado (borrador, abierta, cerrada).','Encuestas',2),
  ('lp03','preguntas','Preguntas de cada encuesta: orden, sección, tipo (única, múltiple, likert, abierta, contacto) y opciones.','Encuestas',3),
  ('lp04','respuestas','Respuestas enviadas a cada encuesta, con fecha y hora, datos en JSON y autorización de contacto.','Encuestas',4)
on conflict (codigo) do nothing;
