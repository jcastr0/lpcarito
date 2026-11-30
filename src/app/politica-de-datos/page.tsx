import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { responsable } from "@/lib/lp/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Política de tratamiento de datos personales — Emprendiendo Juntas",
  description: "Cómo Emprendiendo Juntas recolecta, usa y protege tus datos personales, y cómo ejercer tus derechos (Ley 1581 de 2012).",
};

const fecha = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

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

const Dato = ({ k, children }: { k: string; children: React.ReactNode }) => (
  <li>
    <strong className="text-carbon">{k}:</strong> {children}
  </li>
);

/** Política general de tratamiento de datos personales (Ley 1581 de 2012). Aplica a todos los canales del negocio. */
export default async function Page() {
  const r = await responsable();
  if (!r) notFound();
  const esCorreo = /@/.test(r.correo);
  const correo = esCorreo ? (
    <a className="text-sage-dark underline" href={`mailto:${r.correo}`}>
      {r.correo}
    </a>
  ) : (
    r.correo
  );

  return (
    <main className="min-h-dvh bg-beige px-5 py-10 sm:px-8 lg:py-16">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-sage-dark hover:underline">
          ← Volver al inicio
        </Link>
        <header className="mt-4 rounded-3xl bg-carbon px-6 py-8 text-beige-light lg:px-10 lg:py-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lp/logo-ej-blanco.svg" alt={r.nombreComercial} className="h-20 w-auto lg:h-24" />
          <h1 className="mt-3 font-heading text-3xl leading-tight text-white lg:text-4xl">Política de tratamiento de datos personales</h1>
          <p className="mt-3 text-sm text-beige-dark/80">Vigente desde el {fecha(r.vigencia)}</p>
        </header>

        <div className="mt-8 space-y-8 text-[15px] lg:text-base">
          <Seccion n={1} titulo="Responsable del tratamiento">
            <ul className="space-y-1">
              <Dato k="Responsable">
                {r.nombre}, persona natural que opera con el nombre comercial {r.nombreComercial}
              </Dato>
              <Dato k="NIT">{r.nit}</Dato>
              {r.domicilio && <Dato k="Domicilio">{r.domicilio}</Dato>}
              <Dato k="Correo de atención">{correo}</Dato>
              <Dato k="Teléfono">{r.telefono}</Dato>
            </ul>
            <p>
              La responsable atiende directamente las consultas y reclamos sobre datos personales. Esta política se expide en cumplimiento de la Ley
              1581 de 2012 y del Decreto 1074 de 2015 (Capítulo 25, que compila el Decreto 1377 de 2013), y aplica a todos los datos que{" "}
              {r.nombreComercial} recolecta por cualquier canal: este sitio web, WhatsApp, redes sociales, correo, encuestas, eventos y programas de
              formación.
            </p>
          </Seccion>

          <Seccion n={2} titulo="Datos que se recolectan">
            <ul className="list-disc space-y-1 pl-5">
              <li>Datos de identificación y contacto: nombres, apellidos, correo electrónico y número de teléfono o WhatsApp.</li>
              <li>Datos de la organización a la que perteneces y tu cargo, cuando participas en programas institucionales.</li>
              <li>Opiniones y respuestas que compartes en encuestas, formularios y evaluaciones.</li>
              <li>Información sobre tu participación en programas, talleres y acompañamientos.</li>
              <li>Datos técnicos mínimos de los formularios en línea (fecha, hora y tipo de navegador), para evitar envíos duplicados o automáticos.</li>
            </ul>
            <p>
              No se solicitan datos sensibles (como salud, origen étnico, creencias u orientación política). Si en algún caso fuera necesario, se
              pedirá autorización expresa e informando que su entrega es opcional. No se recolectan datos de niñas, niños o adolescentes sin la
              autorización de su representante legal.
            </p>
          </Seccion>

          <Seccion n={3} titulo="Para qué se usan tus datos">
            <ul className="list-disc space-y-1 pl-5">
              <li>Atender tus solicitudes y prestarte los servicios de formación y acompañamiento contratados.</li>
              <li>Hacer encuestas de satisfacción y de validación para mejorar la propuesta de valor y los programas.</li>
              <li>
                Construir una base de datos de clientes e interesados y enviarte información sobre programas, servicios, eventos y novedades, solo si lo
                autorizas.
              </li>
              <li>Preparar informes y presentaciones con datos agregados o extractos anonimizados, sin nombres ni datos que te identifiquen.</li>
              <li>Cumplir obligaciones legales, contables y tributarias.</li>
            </ul>
            <p>
              Tus datos no se venden ni se ceden a terceros. Pueden almacenarse con proveedores tecnológicos (alojamiento web, correo, mensajería) que
              actúan como encargados del tratamiento, con acceso restringido y conexión cifrada.
            </p>
          </Seccion>

          <Seccion n={4} titulo="Autorización">
            <p>
              Tus datos se tratan con tu autorización previa, expresa e informada, que puedes dar por escrito, en formularios en línea (por ejemplo,
              marcando una casilla) o por cualquier medio que permita consultarla después. La autorización para recibir novedades sobre programas y
              servicios se pide por separado y es voluntaria. Puedes revocar cualquier autorización en cualquier momento, total o parcialmente.
            </p>
          </Seccion>

          <Seccion n={5} titulo="Tus derechos">
            <p>De acuerdo con el artículo 8 de la Ley 1581 de 2012, puedes:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Conocer, actualizar y rectificar tus datos personales.</li>
              <li>Solicitar prueba de la autorización que otorgaste.</li>
              <li>Ser informada o informado, previa solicitud, sobre el uso que se ha dado a tus datos.</li>
              <li>Presentar quejas ante la Superintendencia de Industria y Comercio, una vez agotado el trámite ante la responsable.</li>
              <li>Revocar la autorización y solicitar la supresión de tus datos cuando proceda.</li>
              <li>Acceder gratuitamente a tus datos personales.</li>
            </ul>
          </Seccion>

          <Seccion n={6} titulo="Cómo ejercer tus derechos">
            <p>
              Escribe a {correo} o comunícate al {r.telefono}. Indica tu nombre, el medio por el que quieres recibir la respuesta y lo que solicitas.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong className="text-carbon">Consultas:</strong> se responden en máximo 10 días hábiles, prorrogables por 5 días hábiles más
                informando el motivo.
              </li>
              <li>
                <strong className="text-carbon">Reclamos</strong> (corrección, actualización, supresión o revocatoria): se responden en máximo 15 días
                hábiles, prorrogables por 8 días hábiles más informando el motivo. Si el reclamo está incompleto, se te pedirá completarlo dentro de
                los 5 días siguientes; si pasan 2 meses sin respuesta, se entenderá que desististe.
              </li>
            </ul>
          </Seccion>

          <Seccion n={7} titulo="Seguridad, conservación y vigencia">
            <p>
              Los datos se protegen con medidas razonables de seguridad: acceso restringido con usuario y contraseña y conexión cifrada. Se conservan
              mientras sean necesarios para las finalidades descritas o hasta que revoques tu autorización, salvo deber legal de conservarlos.
            </p>
            <p>
              Esta política rige desde el {fecha(r.vigencia)}. Cualquier cambio sustancial se publicará en esta misma página antes de aplicarse.
            </p>
          </Seccion>
        </div>

        <p className="mt-10 text-center text-xs text-carbon-light">
          {r.nombre} · {r.nombreComercial} · NIT {r.nit}
        </p>
      </article>
    </main>
  );
}
