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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#29251f]/45 px-4 backdrop-blur-xs"
      onClick={cerrarModal}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#f0e2be] bg-[#fffbed] p-6 text-[#29251f] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3 border-b border-[#f0e2be] pb-4">
          <div>
            <span className="inline-block rounded-full bg-[#fff0b5] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#a85d00]">
              {enviada ? "Solicitud registrada" : `Paso ${paso} de 2`}
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#29251f]">
              Postularme por {nombreMascota}
            </h2>
          </div>

          <button
            type="button"
            onClick={cerrarModal}
            aria-label="Cerrar modal"
            className="cursor-pointer rounded-full p-2 text-sm font-semibold text-[#756b5b] hover:bg-[#fff0b5] hover:text-[#29251f]"
          >
            ✕
          </button>
        </div>

        {/* Caso 1: Usuario no autenticado */}
        {!usuario ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-[#756b5b]">
              Para enviar una solicitud de adopción o tránsito necesitás iniciar
              sesión con tu cuenta.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={cerrarModal}
                className="cursor-pointer rounded-full border border-[#e6d5a8] bg-white px-4 py-2 text-xs font-semibold text-[#756b5b]"
              >
                Cancelar
              </button>
              <Link
                to="/iniciar-sesion"
                onClick={cerrarModal}
                className="rounded-full bg-[#f5a000] px-5 py-2.5 text-xs font-semibold text-[#29251f] hover:bg-[#e58e00]"
              >
                Iniciar sesión
              </Link>
            </div>
          </div>
        ) : esAdmin ? (
          /* Caso 2: Cuenta de administrador */
          <div className="mt-5 space-y-4">
            <p className="text-sm text-[#756b5b]">
              Estás conectado como administrador del refugio. Las solicitudes
              solo pueden enviarse desde una cuenta de adoptante.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={cerrarModal}
                className="cursor-pointer rounded-full bg-[#a85d00] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Entendido
              </button>
            </div>
          </div>
        ) : enviada ? (
          /* Caso 3: Solicitud enviada con éxito */
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#e6d5a8] bg-white p-4">
              <p className="text-sm font-bold text-[#29251f]">
                ¡Recibimos tu solicitud!
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#756b5b]">
                El refugio va a revisar tus datos para {nombreMascota} y te
                notificará el resultado por correo electrónico.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={cerrarModal}
                className="cursor-pointer rounded-full bg-[#a85d00] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#8f4f00]"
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
                  <label className="block text-xs font-bold text-[#29251f]">
                    Tipo de postulación
                  </label>
                  <select
                    name="tipoSolicitud"
                    value={form.tipoSolicitud}
                    onChange={handleChange}
                    className="mt-1.5 w-full rounded-xl border border-[#e6d5a8] bg-white px-3.5 py-2.5 text-sm text-[#29251f] focus:border-[#a85d00] focus:outline-none"
                  >
                    <option value="adopcion">Adopción</option>
                    <option value="transito">Hogar de tránsito</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#29251f]">
                    Tipo de vivienda
                  </label>
                  <select
                    name="vivienda"
                    value={form.vivienda}
                    onChange={handleChange}
                    className="mt-1.5 w-full rounded-xl border border-[#e6d5a8] bg-white px-3.5 py-2.5 text-sm text-[#29251f] focus:border-[#a85d00] focus:outline-none"
                  >
                    <option value="casa">Casa</option>
                    <option value="departamento">Departamento</option>
                  </select>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#e6d5a8] bg-white px-4 py-3 text-xs font-medium text-[#29251f]">
                  <input
                    type="checkbox"
                    name="patioObalcon"
                    checked={form.patioObalcon}
                    onChange={handleChange}
                    className="h-4 w-4 rounded accent-[#a85d00]"
                  />
                  <span>Cuento con patio o balcón cerrado</span>
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#e6d5a8] bg-white px-4 py-3 text-xs font-medium text-[#29251f]">
                  <input
                    type="checkbox"
                    name="tieneMascotas"
                    checked={form.tieneMascotas}
                    onChange={handleChange}
                    className="h-4 w-4 rounded accent-[#a85d00]"
                  />
                  <span>Tengo otras mascotas en casa</span>
                </label>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={cerrarModal}
                    className="cursor-pointer rounded-full border border-[#e6d5a8] bg-white px-4 py-2 text-xs font-semibold text-[#756b5b] hover:bg-[#fff0b5]/60"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaso(2)}
                    className="cursor-pointer rounded-full bg-[#f5a000] px-5 py-2.5 text-xs font-semibold text-[#29251f] hover:bg-[#e58e00]"
                  >
                    Siguiente
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#29251f]">
                    ¿Por qué querés adoptar o dar tránsito a {nombreMascota}?
                  </label>
                  <textarea
                    name="motivoAdopcion"
                    rows={4}
                    value={form.motivoAdopcion}
                    onChange={handleChange}
                    placeholder="Contanos sobre tu rutina, experiencia o el espacio que va a tener..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-[#e6d5a8] bg-white px-3.5 py-2.5 text-sm text-[#29251f] focus:border-[#a85d00] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#756b5b]">
                    Mínimo 10 caracteres ({form.motivoAdopcion.trim().length}/10)
                  </p>
                </div>

                {error && (
                  <p className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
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
                    className="cursor-pointer rounded-full border border-[#e6d5a8] bg-white px-4 py-2 text-xs font-semibold text-[#756b5b] hover:bg-[#fff0b5]/60"
                  >
                    Atrás
                  </button>
                  <button
                    type="submit"
                    disabled={cargando}
                    className="cursor-pointer rounded-full bg-[#a85d00] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#8f4f00] disabled:opacity-60"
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
