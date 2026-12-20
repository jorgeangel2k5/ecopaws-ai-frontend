import { Link } from "react-router";

const WHATSAPP_NUMERO = "5493816803489";

const crearLinkWhatsApp = (texto: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

const FORMAS_DE_AYUDAR = [
  {
    numero: "01",
    titulo: "Hogar de tránsito",
    descripcion:
      "Alojá de forma temporal a una mascota mientras se recupera o espera su adopción definitiva. Escribinos por WhatsApp para contarnos cómo es tu hogar y coordinar el ingreso.",
    acciones: [
      {
        etiqueta: "Postularme por WhatsApp",
        href: crearLinkWhatsApp(
          "¡Hola! Me gustaría ofrecerme como hogar de tránsito en EcoPaws IA."
        ),
        tipo: "whatsapp" as const,
      },
    ],
  },
  {
    numero: "02",
    titulo: "Voluntariado y cuidado",
    descripcion:
      "Sumate con tu tiempo para paseos, socialización, acompañamiento en visitas o renovación de espacios. Consultá los días y horarios disponibles por WhatsApp o seguí nuestras convocatorias en redes.",
    acciones: [
      {
        etiqueta: "Coordinar por WhatsApp",
        href: crearLinkWhatsApp(
          "¡Hola! Quisiera sumarme como voluntario/a en EcoPaws IA."
        ),
        tipo: "whatsapp" as const,
      },
      {
        etiqueta: "Ver convocatorias en Instagram",
        href: "https://instagram.com",
        tipo: "social" as const,
      },
    ],
  },
  {
    numero: "03",
    titulo: "Alimentos e insumos médicos",
    descripcion:
      "Colaborá acercando alimento balanceado, mantas, antiparasitarios, gasas o elementos para el refugio. Escribinos por WhatsApp para saber qué necesitamos con más urgencia y coordinar la entrega.",
    acciones: [
      {
        etiqueta: "Coordinar entrega por WhatsApp",
        href: crearLinkWhatsApp(
          "¡Hola! Tengo alimentos o insumos para donar a EcoPaws IA."
        ),
        tipo: "whatsapp" as const,
      },
    ],
  },
  {
    numero: "04",
    titulo: "Difusión en redes sociales",
    descripcion:
      "Compartí nuestras publicaciones en Instagram y Facebook, o reenviá los perfiles de las mascotas por WhatsApp para ayudarlas a encontrar una familia responsable.",
    acciones: [
      {
        etiqueta: "Seguir en Instagram",
        href: "https://instagram.com",
        tipo: "social" as const,
      },
      {
        etiqueta: "Compartir en Facebook",
        href: "https://facebook.com",
        tipo: "social" as const,
      },
    ],
  },
];

export default function ComoAyudar() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-white">
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
            Sumate a la red
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            ¿Cómo podés ayudar en EcoPaws IA?
          </h1>
          <p className="mt-3 text-zinc-400 leading-relaxed">
            No hace falta adoptar para cambiar la vida de un animal. Elegí cómo
            querés colaborar y contactanos directamente por WhatsApp o nuestras
            redes sociales.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {FORMAS_DE_AYUDAR.map((item) => (
            <article
              key={item.numero}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl"
            >
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-sm font-extrabold text-zinc-950">
                  {item.numero}
                </span>
                <h2 className="mt-4 text-xl font-bold text-white">
                  {item.titulo}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {item.descripcion}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5 pt-2">
                {item.acciones.map((accion) => (
                  <a
                    key={accion.etiqueta}
                    href={accion.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                      accion.tipo === "whatsapp"
                        ? "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                        : "border border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-amber-500 hover:text-amber-400"
                    }`}
                  >
                    <span>{accion.etiqueta}</span>
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl md:flex-row">
          <div className="max-w-xl text-center md:text-left">
            <h2 className="text-2xl font-bold text-white">
              ¿Preferís apoyar económicamente?
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Conocé los montos sugeridos y nuestro alias de Mercado Pago o
              explorá las mascotas que hoy buscan familia.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 shrink-0">
            <Link
              to="/donar"
              className="rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-amber-400 transition-colors"
            >
              Ir a Donar
            </Link>
            <Link
              to="/adoptar"
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-5 py-3 text-sm font-semibold text-zinc-200 hover:border-amber-500 hover:text-amber-400 transition-colors"
            >
              Ver mascotas
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}