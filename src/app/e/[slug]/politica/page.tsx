import { permanentRedirect } from "next/navigation";

// La política es general del negocio, no de cada encuesta.
export default function Page() {
  permanentRedirect("/politica-de-datos");
}
