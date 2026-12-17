import { Link } from "react-router";
import logoEcoPaws from "../assets/imagenes/logo-ecopaws.jpg";

interface Error404Props {
  motivo?: "busqueda" | "ruta";
  termino?: string;
}

export function Error404({ motivo = "ruta", termino = "" }: Error404Props) {
  const esBusqueda = motivo === "busqueda";

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-white flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-900 p-8 md:p-10 text-center shadow-2xl">
        <img
          src={logoEcoPaws}
          alt="EcoPaws IA Logo"
          className="w-20 h-20 object-cover rounded-full ring-2 ring-amber-500/60 mx-auto mb-5"
        />

        <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
          {esBusqueda ? "Sin resultados" : "Error 404"}
        </span>

        <h1 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight text-white">
          {esBusqueda
            ? "No encontramos huellitas para esa búsqueda"
            : "Parece que esta ruta se perdió en el camino"}
        </h1>

        <p className="mt-3 text-sm md:text-base text-zinc-400 leading-relaxed">
          {esBusqueda
            ? termino
              ? `No pudimos encontrar mascotas que coincidan con "${termino}". Probá con otro término o explorá todas las mascotas disponibles.`
              : "La búsqueda realizada no arrojó resultados. Probá con otros filtros o mirá todas las mascotas que esperan un hogar."
            : "La página que estás buscando no existe, fue movida o el enlace es incorrecto. Pero no te preocupes: todavía podés volver y seguir ayudando."}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-colors"
          >
            Volver al inicio
          </Link>

          <Link
            to="/adoptar"
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-6 py-3 text-sm font-semibold text-zinc-200 hover:border-amber-500 hover:text-amber-400 transition-colors"
          >
            Ver mascotas en adopción
          </Link>
        </div>
      </div>
    </main>
  );
}

export default Error404;