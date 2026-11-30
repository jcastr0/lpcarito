-- lp02: informe de resultados con enlace privado opcional (solo lectura, sin datos de contacto)
alter table public.lp02 add column if not exists informe_token text;
alter table public.lp02 add column if not exists informe_publico boolean not null default false;
create unique index if not exists lp02_informe_token_key on public.lp02 (informe_token) where informe_token is not null;

-- Criterios de validación de la encuesta de Emprendiendo Juntas (§15 del documento de la bitácora)
update public.lp02
   set contenido = jsonb_set(contenido, '{criterios}', '[
     {"tipo":"pctAlto","codigo":"p05_claridad","umbral":50,"texto":"La mayoría califica la claridad con 4 o 5"},
     {"tipo":"pctAlto","codigo":"p06_relevancia","umbral":50,"texto":"La mayoría califica la relevancia con 4 o 5"},
     {"tipo":"positivas","codigo":"p09_interes","umbral":0,"texto":"Hay interés explícito en conocer más, conversar o recomendar"},
     {"tipo":"opcionMax","codigo":"p07_diferencial","valor":"o7","umbral":25,"texto":"El diferencial se percibe (menos del 25% dice no percibirlo)"},
     {"tipo":"minRespuestas","umbral":20,"texto":"Se alcanzó el mínimo de 20 respuestas"}
   ]'::jsonb, true),
       updated_at = now()
 where codigo = 'validacion-ej-2026' and not (contenido ? 'criterios');

update public.lp00
   set descripcion = 'Cada encuesta: código, enlace (slug), textos, criterios de validación, estado y enlace privado del informe de resultados.',
       updated_at = now()
 where codigo = 'lp02';
