import { useState } from "react";
import { Link } from "react-router";

const MONTOS = [5000, 10000, 20000] as const;
const ALIAS_MP = "EcoPaws.mp.2026";

export default function Donar() {
  const [montoSeleccionado, setMontoSeleccionado] = useState<number | null>(
    10000
  );
  const [copiado, setCopiado] = useState(false);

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
    <div className="bg-amber-50 text-zinc-900">
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-amber-300 bg-amber-200/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-900">
            Apoyo directo
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
            Tu aporte ayuda a rescatar y cuidar más mascotas
          </h1>
          <p className="mt-3 text-zinc-700">
            Cada contribución nos permite sostener alimento, atención médica y
            mejoras en los espacios de recuperación.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-amber-300 bg-white p-6 shadow-xs sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Medio de pago principal
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-zinc-900 sm:text-3xl">
                Donaciones por{" "}
                <span className="text-amber-600">Mercado Pago</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-700">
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
                      onClick={() => setMontoSeleccionado(monto)}
                      className={`rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                        activo
                          ? "bg-amber-600 text-white shadow-md shadow-amber-600/25"
                          : "border border-amber-300 bg-amber-100/70 text-zinc-900 hover:bg-amber-200/80"
                      }`}
                    >
                      Donar ${monto.toLocaleString("es-AR")}
                    </button>
                  );
                })}
              </div>

              {montoSeleccionado !== null && (
                <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-zinc-700">
                  Monto seleccionado:{" "}
                  <strong className="text-amber-800">
                    ${montoSeleccionado.toLocaleString("es-AR")}
                  </strong>
                  . Podés enviarlo por transferencia al alias o coordinar tu
                  aporte.
                </p>
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-100/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-700">
                Alias de Mercado Pago
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-lg font-extrabold text-amber-700 sm:text-xl">
                  {ALIAS_MP}
                </span>
                <button
                  type="button"
                  onClick={copiarAlias}
                  className="rounded-lg border border-amber-400 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-amber-50 transition-colors cursor-pointer"
                >
                  {copiado ? "¡Alias copiado!" : "Copiar alias"}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-amber-300 bg-amber-100/70 p-6 shadow-xs sm:p-8">
            <h2 className="text-2xl font-extrabold text-zinc-900">
              Preguntas Frecuentes
            </h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 shadow-2xs">
                <h3 className="text-base font-extrabold text-amber-700 sm:text-lg">
                  ¿Qué hacen con el dinero donado?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                  Lo utilizamos en comprar alimentos, insumos médicos, juguetes y
                  en renovar los espacios en los cuales tenemos a los animales.
                </p>
              </div>

              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 shadow-2xs">
                <h3 className="text-base font-extrabold text-amber-700 sm:text-lg">
                  ¿Puedo ayudar sin tener que donar dinero?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                  Por supuesto. En EcoPaws recibimos todo tipo de ayudas, como
                  ayuda médica para los animales, mano de obra para la
                  renovación de espacios, entrega de alimentos y difusión.
                </p>
                <Link
                  to="/como-ayudar"
                  className="mt-4 inline-flex items-center rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors"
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