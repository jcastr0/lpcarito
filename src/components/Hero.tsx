import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative min-h-[100dvh] flex items-center pt-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-beige via-beige-light to-sage/8" />
      <div className="absolute top-20 right-[10%] w-[500px] h-[500px] bg-sage/6 rounded-full blur-[120px]" />
      <div className="absolute bottom-10 left-[5%] w-[300px] h-[300px] bg-gold/6 rounded-full blur-[100px]" />

      <div className="relative max-w-6xl mx-auto px-6 pt-8 pb-16 md:py-28 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
        <div className="space-y-8 md:space-y-10 order-2 md:order-1">
          <div className="inline-flex items-center gap-2.5 bg-sage/8 text-sage text-xs font-semibold px-4 py-2 rounded-full tracking-[0.15em] uppercase animate-fade-in-up stagger-1">
            <span className="w-1.5 h-1.5 bg-sage rounded-full animate-pulse" />
            Estrategia · Comunicación · Liderazgo
          </div>

          <h1 className="font-heading text-4xl md:text-5xl lg:text-[3.5rem] font-bold text-carbon leading-[1.1] tracking-tight animate-fade-in-up stagger-2">
            Comunicación estratégica para marcas que quieren crecer con dirección
          </h1>

          <p className="text-lg text-carbon/75 leading-relaxed max-w-lg animate-fade-in-up stagger-3" style={{ maxWidth: "65ch" }}>
            Liderazgo, estrategia de contenido y acompañamiento profesional
            desde una visión humana, organizada y auténtica.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up stagger-4">
            <a
              href="#contacto"
              className="group relative bg-sage text-white font-semibold pl-8 pr-6 py-4 rounded-full hover:bg-sage-dark active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] inline-flex items-center gap-3 text-center justify-center"
            >
              Solicitar asesoría
              <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center group-hover:translate-x-1 group-hover:-translate-y-[1px] group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
                </svg>
              </span>
            </a>
            <a
              href="#servicios"
              className="border border-carbon/15 text-carbon font-semibold px-8 py-4 rounded-full hover:border-sage hover:text-sage active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] text-center"
            >
              Ver servicios
            </a>
          </div>
        </div>

        <div className="relative flex justify-center order-1 md:order-2 animate-scale-in stagger-3">
          <div className="p-2 rounded-[2rem] bg-sage/5 ring-1 ring-sage/10">
            <div className="w-56 h-72 sm:w-64 sm:h-80 md:w-80 md:h-[26rem] rounded-[calc(2rem-0.5rem)] overflow-hidden relative">
              <Image
                src="/carolina-hero.png"
                alt="Leidy Carolina Granados Celis"
                fill
                className="object-cover object-top"
                priority
                sizes="(min-width: 768px) 320px, 256px"
              />
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 md:-bottom-6 md:-right-6 w-24 h-24 md:w-36 md:h-36 border border-gold/20 rounded-[1.5rem] -z-10" />
          <div className="absolute -top-4 -left-4 md:-top-6 md:-left-6 w-16 h-16 md:w-24 md:h-24 border border-sage/20 rounded-full -z-10" />
        </div>
      </div>
    </section>
  );
}
