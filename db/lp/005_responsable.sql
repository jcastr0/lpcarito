-- lp06: configuración general del sitio (clave → valor jsonb). Primera clave: 'responsable' del tratamiento de datos.
create table if not exists public.lp06 (
  clave      text primary key,
  valor      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.lp06 enable row level security;

insert into public.lp00 (codigo, nombre, descripcion, modulo, orden) values
  ('lp06','configuracion','Configuración general del sitio por clave. ''responsable'': datos de quien responde por el tratamiento de datos personales (política general /politica-de-datos).','General',6)
on conflict (codigo) do nothing;

-- Responsable: persona natural con nombre comercial. Contacto tomado de los datos ya confirmados en la encuesta de validación.
insert into public.lp06 (clave, valor)
select 'responsable', jsonb_build_object(
  'nombre', 'Leidy Carolina Granados Celis',
  'nombreComercial', 'Emprendiendo Juntas',
  'nit', coalesce(contenido->'institucional'->>'nit', ''),
  'correo', coalesce(contenido->'institucional'->>'correo', ''),
  'telefono', coalesce(contenido->'institucional'->>'telefono', ''),
  'domicilio', coalesce(contenido->'institucional'->>'domicilio', ''),
  'vigencia', '2026-11-30'
)
from public.lp02 where codigo = 'validacion-ej-2026'
on conflict (clave) do nothing;
