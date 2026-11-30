-- Bitácora 3 (versión Google Forms): respuestas válidas, destacadas y propuesta final escrita por la emprendedora

-- lp04: validez de cada respuesta (pruebas, duplicados, no clientes se excluyen del conteo)
alter table public.lp04 add column if not exists valida boolean not null default true;
alter table public.lp04 add column if not exists motivo_invalida text
  check (motivo_invalida is null or motivo_invalida in ('prueba','duplicado','no_cliente','otro'));
alter table public.lp04 add column if not exists autoriza_info boolean;

-- lp05: aportes destacados (extracto anonimizado + por qué aporta a la validación)
create table if not exists public.lp05 (
  id             uuid primary key default gen_random_uuid(),
  encuesta_id    uuid not null references public.lp02(id) on delete cascade,
  respuesta_id   uuid not null references public.lp04(id) on delete cascade,
  pregunta_codigo text not null,
  extracto       text not null,
  explicacion    text not null default '',
  orden          int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists lp05_encuesta_idx on public.lp05 (encuesta_id, orden);
alter table public.lp05 enable row level security;

-- lp02: propuesta de valor final (la redacta la emprendedora, sin IA) y aportes que motivaron los ajustes
alter table public.lp02 add column if not exists propuesta_final text;
alter table public.lp02 add column if not exists propuesta_final_aportes text;

insert into public.lp00 (codigo, nombre, descripcion, modulo, orden) values
  ('lp05','destacados','Aportes destacados de cada encuesta: extracto anonimizado de una respuesta y explicación de por qué ayuda a validar o ajustar la propuesta.','Encuestas',5)
on conflict (codigo) do nothing;

update public.lp00 set descripcion = 'Respuestas enviadas a cada encuesta: fecha y hora, datos en JSON, autorizaciones (contacto e información futura) y validez (prueba, duplicado, no cliente).', updated_at = now()
 where codigo = 'lp04';
