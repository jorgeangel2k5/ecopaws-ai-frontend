import { Link } from "react-router";
import type { EstadoMascota, Mascota } from "../types/mascota";

interface Props {
  mascota: Mascota;
}

const ETIQUETA_ESTADO: Record<EstadoMascota, string> = {
  Disponible: "Disponible",
  En_transito: "En tránsito",
  Adoptada: "Adoptada",
};

const capitalizarTexto = (valor?: string) => {
  const limpio = (valor ?? "").trim().replace(/_/g, " ");
  if (!limpio) return "";
  return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
};

const capitalizarPalabras = (valor?: string) =>
  (valor ?? "")
    .trim()
    .replace(/_/g, " ")
    .replace(/(^|\s)([a-záéíóúñü])/gi, (_match, espacio, letra) =>
      `${espacio}${letra.toUpperCase()}`
    );

export default function TarjetaMascota({ mascota }: Props) {
  const imagenUrl =
    mascota.images?.[0]?.url || "https://placehold.co/600x400?text=EcoPaws+IA";
  const detalleId = mascota._id ?? mascota.id;

  const estadoTexto =
    ETIQUETA_ESTADO[mascota.status] ?? capitalizarTexto(mascota.status);

  const datosLinea = [
    capitalizarTexto(mascota.species),
    mascota.age ? capitalizarPalabras(mascota.age) : "",
    capitalizarTexto(mascota.sex),
    capitalizarTexto(mascota.size),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="flex h-full min-h-[440px] flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 text-white shadow-xl transition duration-300 hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-2xl">
      <div className="h-72 w-full shrink-0 overflow-hidden bg-zinc-950">
        <img
          src={imagenUrl}
          alt={capitalizarPalabras(mascota.name)}
          className="h-full w-full object-cover object-center transition duration-300 hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="line-clamp-1 text-xl font-bold text-white">
              {capitalizarPalabras(mascota.name)}
            </h3>

            <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
              {estadoTexto}
            </span>
          </div>

          <p className="line-clamp-1 text-sm font-medium text-zinc-400">
            {datosLinea}
          </p>

          {mascota.description && (
            <p className="line-clamp-3 text-sm leading-relaxed text-zinc-300">
              {mascota.description}
            </p>
          )}
        </div>

        <div className="mt-auto pt-1">
          {detalleId ? (
            <Link
              to={`/mascota/${detalleId}`}
              className="block w-full rounded-xl bg-amber-500 px-4 py-3 text-center text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
            >
              Conocer más
            </Link>
          ) : (
            <button
              type="button"
              className="w-full cursor-pointer rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
            >
              Conocer más
            </button>
          )}
        </div>
      </div>
    </article>
  );
}