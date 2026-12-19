import { useState } from "react";
import { Link } from "react-router";
import { crearDonacion } from "../service/servicioDonaciones";

const MONTOS = [5000, 10000, 20000] as const;
const ALIAS_MP = "EcoPaws.mp.2026";

export default function Donar() {
  const [montoSeleccionado, setMontoSeleccionado] = useState<number | null>(
    10000
  );
  const [copiado, setCopiado] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");

  async function iniciarDonacion() {
    if (!montoSeleccionado || procesando) return;

    try {
      setProcesando(true);
      setError("");

      const resultado = await crearDonacion({
        monto: montoSeleccionado,
        tipo: "unica",
      });

      const urlPago = resultado.init_point;

      if (!urlPago) {
        throw new Error("No se recibió el enlace de Mercado Pago.");
      }

      window.location.href = urlPago;
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo iniciar la donación. Intentá nuevamente."
      );
      setProcesando(false);
    }
  }

  async function copiarAlias() {
    try {
      await navigator.clipboard.writeText(ALIAS_MP);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-white">
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
            Apoyo directo
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Tu aporte ayuda a rescatar y cuidar más mascotas
          </h1>

          <p className="mt-3 text-zinc-400">
            Cada contribución nos permite sostener alimento, atención médica y
            mejoras en los espacios de recuperación.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-500">
                Medio de pago principal
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                Donaciones por{" "}
                <span className="text-amber-500">Mercado Pago</span>
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Elegí un monto sugerido para colaborar o transferí libremente
                desde tu cuenta usando nuestro alias.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {MONTOS.map((monto) => {
                  const activo = montoSeleccionado === monto;

                  return (
                    <button
                      key={monto}
                      type="button"
                      disabled={procesando}
                      onClick={() => setMontoSeleccionado(monto)}
                      className={`rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                        activo
                          ? "bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20"
                          : "border border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-amber-500 hover:text-amber-400"
                      }`}
                    >
                      Donar ${monto.toLocaleString("es-AR")}
                    </button>
                  );
                })}
              </div>

              {montoSeleccionado !== null && (
                <p className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs font-medium text-zinc-300">
                  Monto seleccionado:{" "}
                  <strong className="text-amber-400">
                    ${montoSeleccionado.toLocaleString("es-AR")}
                  </strong>
                  . Podés continuar con Mercado Pago o transferir al alias.
                </p>
              )}

              <button
                type="button"
                onClick={iniciarDonacion}
                disabled={montoSeleccionado === null || procesando}
                className="mt-5 w-full rounded-xl bg-amber-500 px-5 py-4 text-sm font-extrabold text-zinc-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {procesando
                  ? "Conectando con Mercado Pago..."
                  : "Donar con Mercado Pago"}
              </button>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                >
                  {error}
                </p>
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                Alias de Mercado Pago
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-lg font-extrabold text-amber-400 sm:text-xl">
                  {ALIAS_MP}
                </span>

                <button
                  type="button"
                  onClick={copiarAlias}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-amber-500 hover:text-amber-400 cursor-pointer"
                >
                  {copiado ? "¡Alias copiado!" : "Copiar alias"}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-8">
            <h2 className="text-2xl font-extrabold text-white">
              Preguntas Frecuentes
            </h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 shadow-md">
                <h3 className="text-base font-extrabold text-amber-500 sm:text-lg">
                  ¿Qué hacen con el dinero donado?
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Lo utilizamos en comprar alimentos, insumos médicos, juguetes y
                  en renovar los espacios en los cuales tenemos a los animales.
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 shadow-md">
                <h3 className="text-base font-extrabold text-amber-500 sm:text-lg">
                  ¿Puedo ayudar sin tener que donar dinero?
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Por supuesto. En EcoPaws recibimos todo tipo de ayudas, como
                  ayuda médica para los animales, mano de obra para la
                  renovación de espacios, entrega de alimentos y difusión.
                </p>

                <Link
                  to="/como-ayudar"
                  className="mt-4 inline-flex items-center rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 transition-colors hover:bg-amber-400"
                >
                  Ver otras formas de ayudar
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}