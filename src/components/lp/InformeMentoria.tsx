// Presentación de resultados para la mentoría (máx. 5 diapositivas, según la bitácora).
// Solo datos agregados y extractos anonimizados: NUNCA nombres, correos ni teléfonos.
import Presentacion, { Diapositiva } from "./Presentacion";

export type DatosMentoria = {
  marca: string;
  logo?: string;
  titulo: string;
  nit?: string;
  intro: string[];
  firmante?: { nombre: string; cargo: string };
  propuesta: string;
  indicacion?: string;
  preguntas: { tema: string; enunciado: string }[];
  enlace: string;
  diligenciaron: number;
  validas: number;
  meta: number;
  excluidas: { motivo: string; n: number }[];
  porDia: { dia: string; n: number }[];
  destacados: { tema: string; extracto: string; explicacion: string }[];
  sectores: { etiqueta: string; n: number }[];
  capturas?: { portada?: string; datos?: string; preguntas?: string[] };
  temas: { tema: string; n: number }[];
  propuestaFinal: string | null;
  aportesFinal: string | null;
};

/** Pantallazo con marco de navegador (barra con la dirección del formulario). */
function Pantallazo({
  src,
  alt,
  url,
  className = "",
  imgClassName = "w-full",
}: {
  src: string;
  alt: string;
  url: string;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <figure className={`overflow-hidden rounded-xl border border-beige-dark bg-white shadow-xl shadow-carbon/10 ${className}`}>
      <div className="flex items-center gap-2 border-b border-beige-dark bg-beige px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#E0B4A8]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#E5CFA0]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#B9CFAE]" />
        <span className="ml-2 truncate rounded-md bg-white px-2 py-0.5 font-mono text-[10px] text-carbon-light">{url.replace(/^https?:\/\//, "")}</span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className={`block h-auto ${imgClassName}`} />
    </figure>
  );
}

const diaCorto = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "short" });
const TOTAL = 5;

export default function InformeMentoria({ d, volver }: { d: DatosMentoria; volver?: { href: string; texto: string } }) {
  const maxDia = Math.max(1, ...d.porDia.map((x) => x.n));
  const pct = Math.min(100, Math.round((d.validas / d.meta) * 100));

  return (
    <Presentacion marca={d.marca} volver={volver}>
      {/* 1. Instrumento */}
      <Diapositiva i={0} titulo="Instrumento de validación" marca={d.marca} total={TOTAL}>
        {d.capturas?.portada ? (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-8">
            <div className="flex flex-col gap-4">
              <Pantallazo src={d.capturas.portada} alt="Portada del formulario" url={d.enlace} />
              <div className="rounded-2xl border border-beige-dark bg-white p-4">
                <p className="text-xs text-carbon-light">Enlace para responder</p>
                <p className="mt-1 break-all font-mono text-sm text-sage-dark">{d.enlace}</p>
                <p className="mt-1.5 text-xs text-carbon-light">Formulario en línea, adaptado a celular · autorización de datos según la Ley 1581 de 2012</p>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              {d.capturas.datos && <Pantallazo src={d.capturas.datos} alt="Paso de datos de contacto del formulario" url={d.enlace} />}
              <div className="rounded-2xl bg-carbon p-4 text-beige-light">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">Propuesta de valor evaluada</p>
                <p className="mt-2 text-xs leading-relaxed text-beige-dark/90">{d.propuesta}</p>
              </div>
            </div>
          </div>
        ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
          {/* Réplica del encabezado del formulario */}
          <div className="overflow-hidden rounded-2xl border border-beige-dark bg-white shadow-xl shadow-carbon/5">
            <div className="bg-carbon px-6 py-6 text-beige-light">
              {d.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.logo} alt={d.marca} className="h-16 w-auto" />
              ) : (
                <p className="text-xs font-medium tracking-wide text-gold-light">{d.marca}</p>
              )}
              {d.nit && <p className="mt-1 text-[11px] text-beige-dark/60">NIT {d.nit}</p>}
              <p className="mt-3 font-heading text-2xl leading-tight text-white lg:text-3xl">{d.titulo}</p>
            </div>
            <div className="space-y-3 px-6 py-5 text-sm leading-relaxed text-carbon-light">
              {d.intro.map((t, i) => (
                <p key={i}>{t}</p>
              ))}
              {d.firmante && (
                <p className="border-t border-beige-dark pt-3">
                  <span className="font-heading text-base text-carbon">{d.firmante.nombre}</span> · {d.firmante.cargo}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col justify-center gap-5">
            <div className="rounded-2xl bg-carbon p-6 text-beige-light">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">Propuesta de valor evaluada</p>
              <p className="mt-3 text-sm leading-relaxed text-beige-dark/90 lg:text-base">{d.propuesta}</p>
            </div>
            <div className="rounded-2xl border border-beige-dark bg-white p-5">
              <p className="text-xs text-carbon-light">Enlace para responder</p>
              <p className="mt-1 break-all font-mono text-sm text-sage-dark">{d.enlace}</p>
              <p className="mt-2 text-xs text-carbon-light">Formulario en línea, adaptado a celular · contacto opcional con autorización expresa (Ley 1581 de 2012)</p>
            </div>
          </div>
        </div>
        )}
      </Diapositiva>

      {/* 2. Preguntas */}
      <Diapositiva i={1} titulo="Cinco preguntas abiertas" marca={d.marca} total={TOTAL}>
        {d.indicacion && <p className="-mt-3 mb-6 text-carbon-light lg:text-lg">{d.indicacion}</p>}
        {d.capturas?.preguntas?.length ? (
          <div className="flex flex-col items-center gap-5 lg:flex-row lg:items-start lg:justify-center">
            {d.capturas.preguntas.map((src, k) => (
              <Pantallazo
                key={src}
                src={src}
                alt={`Preguntas del formulario, parte ${k + 1}`}
                url={d.enlace}
                className="w-full lg:w-auto"
                imgClassName="w-full lg:w-[min(30vw,430px)]"
              />
            ))}
          </div>
        ) : (
        <ol className="grid gap-4 lg:grid-cols-2">
          {d.preguntas.map((p, i) => (
            <li key={i} className={`flex gap-4 rounded-2xl border border-beige-dark bg-white p-5 lg:p-6 ${i === 4 ? "lg:col-span-2" : ""}`}>
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-sage font-heading text-lg text-white">{i + 1}</span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-sage">{p.tema}</p>
                <p className="mt-1 leading-snug text-carbon lg:text-lg">{p.enunciado}</p>
              </div>
            </li>
          ))}
        </ol>
        )}
      </Diapositiva>

      {/* 3. Participación */}
      <Diapositiva i={2} titulo="Participación" marca={d.marca} total={TOTAL}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl bg-carbon p-7 text-beige-light lg:col-span-1">
            <p className="text-sm text-beige-dark/70">Respuestas válidas</p>
            <p className="mt-1 font-poppins text-7xl font-semibold text-white">{d.validas}</p>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-sage-light to-gold" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-sm text-beige-dark/70">Meta: al menos {d.meta} clientes reales</p>
          </div>
          <div className="space-y-4 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-beige-dark bg-white p-5">
                <p className="text-sm text-carbon-light">Personas que diligenciaron el formulario</p>
                <p className="mt-1 font-poppins text-5xl font-semibold text-carbon">{d.diligenciaron}</p>
              </div>
              <div className="rounded-2xl border border-beige-dark bg-white p-5">
                <p className="text-sm text-carbon-light">Excluidas del conteo</p>
                <p className="mt-1 font-poppins text-5xl font-semibold text-carbon">{d.diligenciaron - d.validas}</p>
                {d.excluidas.length > 0 && (
                  <p className="mt-2 text-xs text-carbon-light">{d.excluidas.map((x) => `${x.motivo}: ${x.n}`).join(" · ")}</p>
                )}
              </div>
            </div>
            {d.sectores.length > 0 && (
              <div className="rounded-2xl border border-beige-dark bg-white p-5">
                <p className="text-sm text-carbon-light">Perfil de quienes respondieron</p>
                <ul className="mt-3 space-y-2.5">
                  {d.sectores.map((x) => (
                    <li key={x.etiqueta}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-carbon">{x.etiqueta}</span>
                        <span className="tabular-nums text-carbon-light">
                          <span className="font-semibold text-carbon">{x.n}</span> · {Math.round((x.n / d.validas) * 100)} %
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-beige">
                        <div className="h-full rounded-full bg-sage" style={{ width: `${(x.n / d.validas) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {d.porDia.length > 1 && (
              <div className="rounded-2xl border border-beige-dark bg-white p-5">
                <p className="text-sm text-carbon-light">Respuestas válidas por día</p>
                <div className="mt-3 flex h-28 items-end gap-[2px]" role="img" aria-label={d.porDia.map((x) => `${diaCorto(x.dia)}: ${x.n}`).join(", ")}>
                  {d.porDia.map((x) => (
                    <div key={x.dia} className="flex h-full flex-1 flex-col justify-end" title={`${diaCorto(x.dia)}: ${x.n}`}>
                      <div className="w-full rounded-t-[4px] bg-sage" style={{ height: `${(x.n / maxDia) * 100}%`, minHeight: x.n ? 3 : 0 }} />
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-carbon-light">
                  <span>{diaCorto(d.porDia[0].dia)}</span>
                  <span>{diaCorto(d.porDia.at(-1)!.dia)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Diapositiva>

      {/* 4. Respuestas destacadas */}
      <Diapositiva i={3} titulo="Respuestas destacadas" marca={d.marca} total={TOTAL}>
        {d.temas.length > 0 && (
          <div className="mb-6 rounded-2xl border border-beige-dark bg-white p-5 lg:p-6">
            <p className="text-sm text-carbon-light">
              Temas recurrentes en las respuestas abiertas · personas que los mencionan, de {d.validas}
            </p>
            <ul className="mt-4 grid gap-x-10 gap-y-3 lg:grid-cols-2">
              {d.temas.map((t) => (
                <li key={t.tema}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-carbon">{t.tema}</span>
                    <span className="shrink-0 tabular-nums font-semibold text-carbon">{t.n}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-beige">
                    <div className="h-full rounded-full bg-sage" style={{ width: `${(t.n / d.validas) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
        {d.destacados.length ? (
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {d.destacados.map((x, i) => (
              <article key={i} className="break-inside-avoid rounded-2xl border border-beige-dark bg-white p-5 lg:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-sage">{x.tema}</p>
                <blockquote className="mt-2 border-l-2 border-gold pl-4 font-heading text-lg italic leading-snug text-carbon">“{x.extracto}”</blockquote>
                {x.explicacion && <p className="mt-3 text-sm leading-relaxed text-carbon-light">{x.explicacion}</p>}
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-beige-dark p-8 text-center text-carbon-light">
            Aún no se han seleccionado respuestas destacadas.
          </p>
        )}
        <p className="mt-5 text-xs text-carbon-light">Extractos anonimizados: se omiten nombres, correos, teléfonos y detalles que identifiquen a las personas.</p>
      </Diapositiva>

      {/* 5. Propuesta validada */}
      <Diapositiva i={4} titulo="Validación y proclamación de la propuesta de valor" marca={d.marca} total={TOTAL} oscuro>
        {d.propuestaFinal ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <p
              className={`font-heading leading-snug text-white ${
                d.propuestaFinal.length > 420
                  ? "text-xl lg:text-[1.55rem] lg:leading-snug"
                  : d.propuestaFinal.length > 300
                    ? "text-2xl lg:text-[1.8rem] lg:leading-snug"
                    : "text-2xl lg:text-[2.1rem] lg:leading-tight"
              }`}
            >
              {d.propuestaFinal}
            </p>
            {d.aportesFinal && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">Aportes que motivaron los ajustes</p>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-beige-dark/90">
                  {d.aportesFinal
                    .split("\n")
                    .map((x) => x.trim())
                    .filter(Boolean)
                    .map((x) => (
                      <li key={x} className="flex gap-2.5">
                        <span aria-hidden className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-gold" />
                        <span>{x}</span>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="text-lg text-beige-dark/80">Pendiente: la emprendedora redactará la propuesta final a partir de las respuestas.</p>
        )}
      </Diapositiva>
    </Presentacion>
  );
}
