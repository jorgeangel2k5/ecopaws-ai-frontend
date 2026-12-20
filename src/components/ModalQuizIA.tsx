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

const capitalizarOraciones = (valor?: string) =>
  (valor ?? "")
    .trim()
    .replace(/(^\s*|[.!?]\s+)([a-záéíóúñü])/g, (_match, prefijo, letra) =>
      `${prefijo}${letra.toUpperCase()}`
    );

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

  const nombreFormateado = capitalizarPalabras(
    mascota?.name || recomendacion?.nombreMascota || "Tu compañero ideal"
  );
  const especieFormateada = capitalizarTexto(mascota?.species);
  const tamanoFormateado = capitalizarTexto(mascota?.size);
  const energiaFormateada = capitalizarTexto(mascota?.energyLevel);
  const motivoFormateado = capitalizarOraciones(recomendacion?.motivo);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 backdrop-blur-xs px-4 transition-opacity duration-200"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 text-white shadow-2xl transition-all duration-200 animate-[fadeIn_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-400">
              ✦ Asistente IA
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-white">
              Test de compatibilidad
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Contanos sobre tu hogar para sugerirte una mascota ideal.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar modal"
            className="rounded-full p-2 text-sm font-semibold text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {!resultado ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-200">
                ¿Cómo es el espacio del hogar?
              </label>
              <div className="relative mt-1.5">
                <select
                  name="espacio"
                  value={form.espacio}
                  onChange={handleChange}
                  className="w-full appearance-none rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-3.5 pr-10 text-sm text-white shadow-2xs focus:border-amber-500 focus:outline-none"
                >
                  <option value="Departamento">Departamento</option>
                  <option value="Casa con patio">Casa con patio</option>
                  <option value="Casa con patio grande">Casa con patio grande</option>
                </select>
                <svg
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-200">
                Tiempo disponible por día
              </label>
              <div className="relative mt-1.5">
                <select
                  name="tiempoDisponible"
                  value={form.tiempoDisponible}
                  onChange={handleChange}
                  className="w-full appearance-none rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-3.5 pr-10 text-sm text-white shadow-2xs focus:border-amber-500 focus:outline-none"
                >
                  <option value="Menos de 2 horas">Menos de 2 horas</option>
                  <option value="2 a 4 horas diarias">2 a 4 horas diarias</option>
                  <option value="Más de 4 horas">Más de 4 horas</option>
                </select>
                <svg
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-xs font-medium text-zinc-200 hover:border-zinc-700 transition-colors">
              <input
                type="checkbox"
                name="presenciaNinos"
                checked={form.presenciaNinos}
                onChange={handleChange}
                className="h-4 w-4 rounded accent-amber-500"
              />
              <span>Hay niños en casa</span>
            </label>

            {error && (
              <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onCerrar}
                className="rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={cargando}
                className="rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {cargando ? "Analizando..." : "Buscar mascota ideal"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 shadow-2xs">
              {mascota?.images?.[0]?.url && (
                <img
                  src={mascota.images[0].url}
                  alt={nombreFormateado}
                  className="mb-3.5 h-44 w-full rounded-xl object-cover"
                />
              )}

              <div className="flex items-center justify-between gap-2">
                <p className="text-base font-extrabold text-white">
                  {nombreFormateado}
                </p>
                {typeof recomendacion?.puntajeCompatibilidad === "number" && (
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-400">
                    {recomendacion.puntajeCompatibilidad}% match
                  </span>
                )}
              </div>

              {(especieFormateada || tamanoFormateado || energiaFormateada) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {especieFormateada && (
                    <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                      {especieFormateada}
                    </span>
                  )}
                  {tamanoFormateado && (
                    <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                      {tamanoFormateado}
                    </span>
                  )}
                  {energiaFormateada && (
                    <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                      Energía: {energiaFormateada}
                    </span>
                  )}
                </div>
              )}

              {motivoFormateado && (
                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  {motivoFormateado}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={reiniciar}
                className="rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                Volver a intentar
              </button>
              <button
                type="button"
                onClick={onCerrar}
                className="rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-colors cursor-pointer"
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