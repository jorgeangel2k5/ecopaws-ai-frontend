import type { Mascota } from "../types/mascota";

interface Props {
  mascota: Mascota;
}

export default function TarjetaMascota({ mascota }: Props) {
  return (
    <article className="overflow-hidden rounded-2xl border border-[#f0dfa0] bg-[#fffbed] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <img
        src={mascota.imagen}
        alt={mascota.nombre}
        className="h-56 w-full object-cover"
      />

      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xl font-bold text-[#29251f]">
            {mascota.nombre}
          </h3>

          <span className="rounded-full bg-[#fff0b5] px-3 py-1 text-xs font-semibold text-[#a85d00]">
            {mascota.estado}
          </span>
        </div>

        <p className="text-sm font-medium text-[#765d39]">
          {mascota.especie} · {mascota.edad} · {mascota.sexo}
        </p>

        <p className="text-sm leading-relaxed text-[#665e50]">
          {mascota.descripcion}
        </p>

        <button
          type="button"
          className="w-full rounded-lg bg-[#f5a000] px-4 py-3 font-semibold text-[#29251f] transition hover:bg-[#e58e00]"
        >
          Conocer más
        </button>
      </div>
    </article>
  );
}