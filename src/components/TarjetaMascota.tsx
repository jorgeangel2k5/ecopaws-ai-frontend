import { Link } from "react-router";
import type { EstadoMascota, Mascota } from "../types/mascota";

interface Props {
  mascota: Mascota;
}

const ETIQUETA_ESTADO: Record<EstadoMascota, string> = {
  disponible: "Disponible",
  en_transito: "En tránsito",
  adoptada: "Adoptada",
};

export default function TarjetaMascota({ mascota }: Props) {
  const imagenUrl =
    mascota.images[0]?.url || "https://placehold.co/600x400?text=EcoPaws+IA";
  const detalleId = mascota._id ?? mascota.id;

  return (
    <article className="overflow-hidden rounded-2xl border border-[#f0dfa0] bg-[#fffbed] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <img
        src={imagenUrl}
        alt={mascota.name}
        className="h-56 w-full object-cover"
      />

      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xl font-bold text-[#29251f]">
            {mascota.name}
          </h3>

          <span className="rounded-full bg-[#fff0b5] px-3 py-1 text-xs font-semibold text-[#a85d00]">
            {ETIQUETA_ESTADO[mascota.status]}
          </span>
        </div>

        <p className="text-sm font-medium text-[#765d39]">
          {mascota.species}
          {mascota.age ? ` · ${mascota.age}` : ""} · {mascota.sex} ·{" "}
          {mascota.size}
        </p>

        {mascota.description && (
          <p className="text-sm leading-relaxed text-[#665e50]">
            {mascota.description}
          </p>
        )}

        {detalleId ? (
          <Link
            to={`/mascota/${detalleId}`}
            className="block w-full rounded-lg bg-[#f5a000] px-4 py-3 text-center font-semibold text-[#29251f] transition hover:bg-[#e58e00]"
          >
            Conocer más
          </Link>
        ) : (
          <button
            type="button"
            className="w-full rounded-lg bg-[#f5a000] px-4 py-3 font-semibold text-[#29251f] transition hover:bg-[#e58e00] cursor-pointer"
          >
            Conocer más
          </button>
        )}
      </div>
    </article>
  );
}