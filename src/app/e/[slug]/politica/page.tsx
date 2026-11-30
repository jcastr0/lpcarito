import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { encuestaPorSlug, preguntasDe } from "@/lib/lp/db";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = {
  title: "Política de tratamiento de datos personales",
  robots: { index: false, follow: false },
};

const fecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Bogota" });

function Seccion({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-beige-dark pt-6">
      <h2 className="font-heading text-xl text-carbon lg:text-2xl">
        <span className="mr-2 text-sage">{n}.</span>
        {titulo}
      </h2>
      <div className="mt-3 space-y-3 leading-relaxed text-carbon-light">{children}</div>
    </section>
  );
}

/** Política de tratamiento de datos personales (Ley 1581 de 2012), generada con los datos institucionales de la encuesta. */
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const encuesta = await encuestaPorSlug(slug);
  const inst = encuesta?.contenido.institucional;
  if (!encuesta || !inst) notFound();

  const contacto = (await preguntasDe(encuesta.id)).find((p) => p.tipo === "contacto");
  const campos = (contacto?.config.campos ?? []).map((c) => c.etiqueta.charAt(0).toLowerCase() + c.etiqueta.slice(1));
  const pideInfo = !!encuesta.contenido.privacidad.consentimientoInfo;
  const esCorreo = /@/.test(inst.correo);

  return (
    <main className="min-h-dvh bg-beige px-5 py-10 sm:px-8 lg:py-16">
      <article className="mx-auto max-w-3xl">
        <header className="rounded-3xl bg-carbon px-6 py-8 text-beige-light lg:px-10 lg:py-10">
          <p className="text-sm font-medium text-gold-light">{inst.razonSocial}</p>
          <p className="mt-1 text-xs text-beige-dark/60">NIT {inst.nit}</p>
          <h1 className="mt-4 font-heading text-3xl leading-tight text-white lg:text-4xl">Política de tratamiento de datos personales</h1>
          <p className="mt-3 text-sm text-beige-dark/80">
            Aplica a la encuesta «{encuesta.contenido.titulo}» · Vigente desde el {fecha(encuesta.created_at)}
          </p>
        </header>

        <div className="mt-8 space-y-8 text-[15px] lg:text-base">
          <Seccion n={1} titulo="Responsable del tratamiento">
            <ul className="space-y-1">
              <li>
                <strong className="text-carbon">Nombre o razón social:</strong> {inst.razonSocial}
              </li>
              <li>
                <strong className="text-carbon">NIT:</strong> {inst.nit}
              </li>
              {inst.domicilio && (
                <li>
                  <strong className="text-carbon">Domicilio:</strong> {inst.domicilio}
                </li>
              )}
              <li>
                <strong className="text-carbon">Correo o dirección de atención:</strong>{" "}
                {esCorreo ? (
                  <a className="text-sage-dark underline" href={`mailto:${inst.correo}`}>
                    {inst.correo}
                  </a>
                ) : (
                  inst.correo
                )}
              </li>
              <li>
                <strong className="text-carbon">Teléfono:</strong> {inst.telefono}
              </li>
              <li>
                <strong className="text-carbon">Persona encargada de atender solicitudes:</strong> {inst.firmante}, {inst.cargo}
              </li>
            </ul>
            <p>
              Esta política se expide en cumplimiento de la Ley 1581 de 2012 y del Decreto 1074 de 2015 (Capítulo 25, que compila el Decreto 1377 de
              2013).
            </p>
          </Seccion>

          <Seccion n={2} titulo="Datos que se recolectan">
            <p>
              Las respuestas a las preguntas de la encuesta, que son opiniones sobre la propuesta de valor. No se piden datos personales en esas
              preguntas y se recomienda no incluirlos.
            </p>
            {campos.length > 0 && (
              <p>
                De forma <strong className="text-carbon">opcional</strong> y solo si la persona lo autoriza expresamente: {campos.join(", ")}. Quien no
                autoriza puede enviar sus respuestas sin dejar datos de contacto.
              </p>
            )}
            <p>Datos técnicos mínimos del envío: fecha y hora, y el tipo de navegador o dispositivo, usados para evitar envíos duplicados o automáticos.</p>
            <p>No se solicitan datos sensibles ni datos de niñas, niños o adolescentes.</p>
          </Seccion>

          <Seccion n={3} titulo="Finalidades">
            <ul className="list-disc space-y-1 pl-5">
              <li>Validar y mejorar la propuesta de valor de {inst.razonSocial}.</li>
              <li>Contactar, para hacer seguimiento a esta encuesta, a quien haya autorizado el uso de sus datos de contacto.</li>
              {pideInfo && <li>Enviar información sobre programas y servicios, solo a quien haya marcado esa autorización adicional.</li>}
              <li>
                Preparar una presentación de resultados con datos agregados y extractos anonimizados, sin nombres, correos, teléfonos ni detalles que
                identifiquen a las personas.
              </li>
            </ul>
            <p>
              Los datos no se venden ni se ceden a terceros. Se almacenan con proveedores tecnológicos de alojamiento que actúan como encargados del
              tratamiento, con acceso restringido mediante usuario y contraseña y conexión cifrada.
            </p>
          </Seccion>

          <Seccion n={4} titulo="Derechos de los titulares">
            <p>De acuerdo con el artículo 8 de la Ley 1581 de 2012, quien entrega sus datos puede:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Conocer, actualizar y rectificar sus datos personales.</li>
              <li>Solicitar prueba de la autorización otorgada.</li>
              <li>Ser informado, previa solicitud, sobre el uso que se ha dado a sus datos.</li>
              <li>Presentar quejas ante la Superintendencia de Industria y Comercio, una vez agotado el trámite ante el responsable.</li>
              <li>Revocar la autorización y solicitar la supresión de sus datos cuando proceda.</li>
              <li>Acceder de forma gratuita a sus datos personales.</li>
            </ul>
          </Seccion>

          <Seccion n={5} titulo="Cómo ejercer los derechos">
            <p>
              Envía tu solicitud a {inst.correo} o comunícate al {inst.telefono}, indicando tu nombre, el medio para responderte y lo que solicitas.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong className="text-carbon">Consultas:</strong> se responden en máximo 10 días hábiles, prorrogables por 5 días hábiles más
                informando el motivo.
              </li>
              <li>
                <strong className="text-carbon">Reclamos</strong> (corrección, actualización, supresión o revocatoria): se responden en máximo 15 días
                hábiles, prorrogables por 8 días hábiles más informando el motivo. Si el reclamo está incompleto, se pedirá completarlo dentro de los 5
                días siguientes; si pasan 2 meses sin respuesta, se entenderá que se desistió.
              </li>
            </ul>
          </Seccion>

          <Seccion n={6} titulo="Vigencia">
            <p>
              Esta política rige desde el {fecha(encuesta.created_at)}. Los datos se conservarán mientras sean necesarios para las finalidades
              descritas o hasta que el titular revoque su autorización, salvo deber legal o contractual de conservarlos. Cualquier cambio sustancial
              se informará por este mismo medio.
            </p>
          </Seccion>
        </div>

        <p className="mt-10 text-center text-xs text-carbon-light">
          {inst.razonSocial} · NIT {inst.nit}
        </p>
      </article>
    </main>
  );
}
