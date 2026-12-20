import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { obtenerEstadoDonacion } from "../service/servicioDonaciones";

type TipoResultado = "exito" | "pendiente" | "error";

interface Props {
  tipo: TipoResultado;
}

interface Donacion {
  estado: "pendiente" | "aprobada" | "rechazada";
  monto: number;
  moneda: string;
}

export default function ResultadoDonacion({ tipo }: Props) {
  const [parametros] = useSearchParams();
  const [donacion, setDonacion] = useState<Donacion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  const id = parametros.get("external_reference");
  const tokenConsulta = parametros.get("tokenConsulta");
  
 if (!id || !tokenConsulta) {
  setError("No encontramos los datos necesarios para consultar la donación.");
  setCargando(false);
  return;
}

  let cancelado = false;
  let intentos = 0;
  let temporizador: ReturnType<typeof setTimeout>;

  const consultarDonacion = async () => {
    try {
      const resultado = await obtenerEstadoDonacion(id, tokenConsulta);

      if (cancelado) return;

      setDonacion(resultado);

      if (
        resultado.estado === "aprobada" ||
        resultado.estado === "rechazada"
      ) {
        setCargando(false);
        return;
      }

      intentos++;

      if (intentos >= 10) {
        setCargando(false);
        return;
      }

      temporizador = setTimeout(consultarDonacion, 3000);
    } catch (error) {
      if (cancelado) return;

      setError(
        error instanceof Error
          ? error.message
          : "No se pudo consultar la donación."
      );

      setCargando(false);
    }
  };

  consultarDonacion();

  return () => {
    cancelado = true;
    clearTimeout(temporizador);
  };
}, [parametros]);

 const titulo =
  donacion?.estado === "aprobada"
    ? "¡Gracias por tu donación!"
    : donacion?.estado === "rechazada" || tipo === "error"
      ? "No se pudo completar el pago"
      : "Tu pago está pendiente";

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-zinc-950 px-4 py-16 text-white">
      <section className="w-full max-w-xl rounded-3xl border border-zinc-800 bg-zinc-900 p-8 text-center shadow-2xl">
        <h1 className="text-3xl font-extrabold text-amber-500">
          {titulo}
        </h1>

        {cargando ? (
          <p className="mt-6 text-zinc-400">
            Estamos verificando tu donación...
          </p>
        ) : error ? (
          <p role="alert" className="mt-6 text-red-400">
            {error}
          </p>
        ) : donacion ? (
          <>
            <p className="mt-5 text-zinc-300">
              Estado de tu donación:{" "}
              <strong className="text-amber-400">
                {donacion.estado}
              </strong>
            </p>

            <p className="mt-3 text-2xl font-bold">
              {donacion.moneda} ${donacion.monto.toLocaleString("es-AR")}
            </p>

            {donacion.estado === "aprobada" ? (
              <p className="mt-4 text-zinc-400">
                Tu aporte ayudará a seguir cuidando a más mascotas.
              </p>
            ) : (
              <p className="mt-4 text-zinc-400">
                Estamos esperando la confirmación de Mercado Pago.
              </p>
            )}
          </>
        ) : null}

        <Link
          to="/"
          className="mt-8 inline-block rounded-xl bg-amber-500 px-6 py-3 font-bold text-zinc-950 transition hover:bg-amber-400"
        >
          Volver a EcoPaws
        </Link>
      </section>
    </main>
  );
}