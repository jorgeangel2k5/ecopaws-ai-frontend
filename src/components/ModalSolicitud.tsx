import { useState, type ChangeEvent, type SyntheticEvent } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import type { TipoSolicitud, TipoVivienda } from "../types/solicitud";

interface ModalSolicitudProps {
  abierto: boolean;
  onCerrar: () => void;
  mascotaId: string;
  nombreMascota: string;
}

interface FormState {
  tipoSolicitud: TipoSolicitud;
  vivienda: TipoVivienda;
  patioObalcon: boolean;
  tieneMascotas: boolean;
  motivoAdopcion: string;
}

const VALORES_INICIALES: FormState = {
  tipoSolicitud: "adopcion",
  vivienda: "casa",
  patioObalcon: false,
  tieneMascotas: false,
  motivoAdopcion: "",
};

export default function ModalSolicitud({
  abierto,
  onCerrar,
  mascotaId,
  nombreMascota,
}: ModalSolicitudProps) {
  const { usuario, esAdmin } = useAuth();

  // Estados del formulario multipaso (Paso 1: Hogar, Paso 2: Motivo)
  const [paso, setPaso] = useState<1 | 2>(1);
  const [form, setForm] = useState<FormState>(VALORES_INICIALES);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [enviada, setEnviada] = useState(false);

  if (!abierto) return null;

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function cerrarModal() {
    setPaso(1);
    setForm(VALORES_INICIALES);
    setError("");
    setEnviada(false);
    onCerrar();
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const motivoLimpio = form.motivoAdopcion.trim();
    if (motivoLimpio.length < 10) {
      setError("El motivo debe tener al menos 10 caracteres.");
      return;
    }

    try {
      setCargando(true);

      const res = await fetch(`${import.meta.env.VITE_API_URL}/solicitudes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mascotaId,
          tipoSolicitud: form.tipoSolicitud,
          vivienda: form.vivienda,
          patioObalcon: form.patioObalcon,
          tieneMascotas: form.tieneMascotas,
          motivoAdopcion: motivoLimpio,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        const primerErrorValidacion = data.errors
          ? (Object.values(data.errors)[0] as { msg?: string })?.msg
          : "";
        throw new Error(
          primerErrorValidacion ||
            data.message ||
            "No se pudo enviar la solicitud."
        );
      }

      setEnviada(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al enviar la solicitud."
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 px-4 backdrop-blur-xs"
      onClick={cerrarModal}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-400">
              {enviada ? "Solicitud registrada" : `Paso ${paso} de 2`}
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-white">
              Postularme por {nombreMascota}
            </h2>
          </div>

          <button
            type="button"
            onClick={cerrarModal}
            aria-label="Cerrar modal"
            className="cursor-pointer rounded-full p-2 text-sm font-semibold text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Caso 1: Usuario no autenticado */}
        {!usuario ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-zinc-400">
              Para enviar una solicitud de adopción o tránsito necesitás iniciar
              sesión con tu cuenta.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={cerrarModal}
                className="cursor-pointer rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-zinc-700"
              >
                Cancelar
              </button>
              <Link
                to="/iniciar-sesion"
                onClick={cerrarModal}
                className="rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
              >
                Iniciar sesión
              </Link>
            </div>
          </div>
        ) : esAdmin ? (
          /* Caso 2: Cuenta de administrador */
          <div className="mt-5 space-y-4">
            <p className="text-sm text-zinc-400">
              Estás conectado como administrador del refugio. Las solicitudes
              solo pueden enviarse desde una cuenta de adoptante.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={cerrarModal}
                className="cursor-pointer rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
              >
                Entendido
              </button>
            </div>
          </div>
        ) : enviada ? (
          /* Caso 3: Solicitud enviada con éxito */
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
              <p className="text-sm font-bold text-white">
                ¡Recibimos tu solicitud!
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                El refugio va a revisar tus datos para {nombreMascota} y te
                notificará el resultado por correo electrónico.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={cerrarModal}
                className="cursor-pointer rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
              >
                Listo
              </button>
            </div>
          </div>
        ) : (
          /* Caso 4: Formulario multipaso */
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {paso === 1 ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-zinc-200">
                    Tipo de postulación
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      name="tipoSolicitud"
                      value={form.tipoSolicitud}
                      onChange={handleChange}
                      className="w-full appearance-none rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-3.5 pr-10 text-sm text-white focus:border-amber-500 focus:outline-none"
                    >
                      <option value="adopcion">Adopción</option>
                      <option value="transito">Hogar de tránsito</option>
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
                    Tipo de vivienda
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      name="vivienda"
                      value={form.vivienda}
                      onChange={handleChange}
                      className="w-full appearance-none rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-3.5 pr-10 text-sm text-white focus:border-amber-500 focus:outline-none"
                    >
                      <option value="casa">Casa</option>
                      <option value="departamento">Departamento</option>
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

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-xs font-medium text-zinc-200 transition hover:border-zinc-700">
                  <input
                    type="checkbox"
                    name="patioObalcon"
                    checked={form.patioObalcon}
                    onChange={handleChange}
                    className="h-4 w-4 rounded accent-amber-500"
                  />
                  <span>
                    {form.vivienda === "casa"
                      ? "Cuento con patio"
                      : "Cuento con balcón cerrado"}
                  </span>
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-xs font-medium text-zinc-200 transition hover:border-zinc-700">
                  <input
                    type="checkbox"
                    name="tieneMascotas"
                    checked={form.tieneMascotas}
                    onChange={handleChange}
                    className="h-4 w-4 rounded accent-amber-500"
                  />
                  <span>Tengo otras mascotas en casa</span>
                </label>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={cerrarModal}
                    className="cursor-pointer rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-zinc-700"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaso(2)}
                    className="cursor-pointer rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
                  >
                    Siguiente
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-zinc-200">
                    ¿Por qué querés adoptar o dar tránsito a {nombreMascota}?
                  </label>
                  <textarea
                    name="motivoAdopcion"
                    rows={4}
                    value={form.motivoAdopcion}
                    onChange={handleChange}
                    placeholder="Contanos sobre tu rutina, experiencia o el espacio que va a tener..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-zinc-400">
                    Mínimo 10 caracteres ({form.motivoAdopcion.trim().length}/10)
                  </p>
                </div>

                {error && (
                  <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setPaso(1);
                    }}
                    className="cursor-pointer rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-zinc-700"
                  >
                    Atrás
                  </button>
                  <button
                    type="submit"
                    disabled={cargando}
                    className="cursor-pointer rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:opacity-60"
                  >
                    {cargando ? "Enviando..." : "Enviar solicitud"}
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}