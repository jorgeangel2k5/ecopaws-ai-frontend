import { useState, type ChangeEvent, type SyntheticEvent } from "react";

interface ModalQuizIAProps {
  abierto: boolean;
  onCerrar: () => void;
}

interface QuizFormState {
  espacio: string;
  tiempoDisponible: string;
  presenciaNinos: boolean;
}

interface MascotaRecomendada {
  _id?: string;
  name?: string;
  species?: string;
  size?: string;
  energyLevel?: string;
  images?: { url?: string }[];
}

interface RecomendacionIA {
  mascotaId?: string;
  nombreMascota?: string;
  puntajeCompatibilidad?: number;
  motivo?: string;
}

interface QuizRespuesta {
  ok: boolean;
  recomendacion?: RecomendacionIA;
  mascota?: MascotaRecomendada;
  message?: string;
  error?: string;
}

const VALORES_INICIALES: QuizFormState = {
  espacio: "Departamento",
  tiempoDisponible: "2 a 4 horas diarias",
  presenciaNinos: false,
};

export default function ModalQuizIA({ abierto, onCerrar }: ModalQuizIAProps) {
  const [form, setForm] = useState<QuizFormState>(VALORES_INICIALES);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<QuizRespuesta | null>(null);

  if (!abierto) return null;

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setResultado(null);

    try {
      setCargando(true);
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/ia/quiz-compatibilidad`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            espacio: form.espacio,
            tiempoDisponible: form.tiempoDisponible,
            presenciaNinos: Boolean(form.presenciaNinos),
          }),
        }
      );

      const data: QuizRespuesta = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(
          data.message || data.error || "No se pudo obtener la recomendación."
        );
      }

      setResultado(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al consultar el quiz."
      );
    } finally {
      setCargando(false);
    }
  }

  function reiniciar() {
    setForm(VALORES_INICIALES);
    setError("");
    setResultado(null);
  }

  const mascota = resultado?.mascota;
  const recomendacion = resultado?.recomendacion;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#29251f]/45 backdrop-blur-xs px-4 transition-opacity duration-200"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#f0e2be] bg-[#fffbed] p-6 text-[#29251f] shadow-2xl transition-all duration-200 animate-[fadeIn_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#f0e2be] pb-4">
          <div>
            <span className="inline-block rounded-full bg-[#fff0b5] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#a85d00]">
              ✦ Asistente IA
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#29251f]">
              Test de compatibilidad
            </h2>
            <p className="mt-0.5 text-xs text-[#756b5b]">
              Contanos sobre tu hogar para sugerirte una mascota ideal.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar modal"
            className="rounded-full p-2 text-sm font-semibold text-[#756b5b] hover:bg-[#fff0b5] hover:text-[#29251f] transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {!resultado ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#29251f]">
                ¿Cómo es el espacio del hogar?
              </label>
              <select
                name="espacio"
                value={form.espacio}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-[#e6d5a8] bg-white px-3.5 py-2.5 text-sm text-[#29251f] shadow-2xs focus:border-[#a85d00] focus:outline-none"
              >
                <option value="Departamento">Departamento</option>
                <option value="Casa con patio">Casa con patio</option>
                <option value="Casa con patio grande">Casa con patio grande</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#29251f]">
                Tiempo disponible por día
              </label>
              <select
                name="tiempoDisponible"
                value={form.tiempoDisponible}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-[#e6d5a8] bg-white px-3.5 py-2.5 text-sm text-[#29251f] shadow-2xs focus:border-[#a85d00] focus:outline-none"
              >
                <option value="Menos de 2 horas">Menos de 2 horas</option>
                <option value="2 a 4 horas diarias">2 a 4 horas diarias</option>
                <option value="Más de 4 horas">Más de 4 horas</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#e6d5a8] bg-white px-4 py-3 text-xs font-medium text-[#29251f] hover:border-[#a85d00]/60 transition-colors">
              <input
                type="checkbox"
                name="presenciaNinos"
                checked={form.presenciaNinos}
                onChange={handleChange}
                className="h-4 w-4 rounded accent-[#a85d00]"
              />
              <span>Hay niños en casa</span>
            </label>

            {error && (
              <p className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onCerrar}
                className="rounded-full border border-[#e6d5a8] bg-white px-4 py-2 text-xs font-semibold text-[#756b5b] hover:bg-[#fff0b5]/60 hover:text-[#29251f] transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={cargando}
                className="rounded-full bg-[#a85d00] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#8f4f00] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {cargando ? "Analizando..." : "Buscar mascota ideal"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#e6d5a8] bg-white p-4 shadow-2xs">
              {mascota?.images?.[0]?.url && (
                <img
                  src={mascota.images[0].url}
                  alt={
                    mascota.name ||
                    recomendacion?.nombreMascota ||
                    "Mascota recomendada"
                  }
                  className="mb-3.5 h-44 w-full rounded-xl object-cover"
                />
              )}

              <div className="flex items-center justify-between gap-2">
                <p className="text-base font-extrabold text-[#29251f]">
                  {mascota?.name ||
                    recomendacion?.nombreMascota ||
                    "Tu compañero ideal"}
                </p>
                {typeof recomendacion?.puntajeCompatibilidad === "number" && (
                  <span className="rounded-full bg-[#fff0b5] px-3 py-1 text-xs font-bold text-[#a85d00]">
                    {recomendacion.puntajeCompatibilidad}% match
                  </span>
                )}
              </div>

              {(mascota?.species || mascota?.size || mascota?.energyLevel) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {mascota.species && (
                    <span className="rounded-full bg-[#fffbed] px-2.5 py-0.5 text-[11px] font-medium text-[#756b5b] border border-[#f0e2be]">
                      {mascota.species}
                    </span>
                  )}
                  {mascota.size && (
                    <span className="rounded-full bg-[#fffbed] px-2.5 py-0.5 text-[11px] font-medium text-[#756b5b] border border-[#f0e2be]">
                      {mascota.size}
                    </span>
                  )}
                  {mascota.energyLevel && (
                    <span className="rounded-full bg-[#fffbed] px-2.5 py-0.5 text-[11px] font-medium text-[#756b5b] border border-[#f0e2be]">
                      Energía: {mascota.energyLevel}
                    </span>
                  )}
                </div>
              )}

              <p className="mt-3 text-xs leading-relaxed text-[#756b5b]">
                {recomendacion?.motivo}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={reiniciar}
                className="rounded-full border border-[#e6d5a8] bg-white px-4 py-2 text-xs font-semibold text-[#756b5b] hover:bg-[#fff0b5]/60 hover:text-[#29251f] transition-colors cursor-pointer"
              >
                Volver a intentar
              </button>
              <button
                type="button"
                onClick={onCerrar}
                className="rounded-full bg-[#a85d00] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#8f4f00] transition-colors cursor-pointer"
              >
                Listo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}