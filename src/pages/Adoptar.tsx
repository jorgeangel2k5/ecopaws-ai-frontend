import { useEffect, useState } from "react";
import {
  BarraDeBusqueda,
  type FiltrosBusqueda,
} from "../components/barradebusqueda";
import TarjetaMascota from "../components/TarjetaMascota";
import type { Mascota } from "../types/mascota";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function extraerMascotas(payload: unknown): Mascota[] {
  if (Array.isArray(payload)) return payload as Mascota[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.mascotas)) return obj.mascotas as Mascota[];
    if (Array.isArray(obj.data)) return obj.data as Mascota[];
  }
  return [];
}

export default function Adoptar() {
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [filtros, setFiltros] = useState<FiltrosBusqueda>({
    termino: "",
    especie: "todos",
    edad: "todas",
  });

  useEffect(() => {
    const controller = new AbortController();

    const obtenerMascotas = async () => {
      setCargando(true);
      setError("");

      try {
        const respuesta = await fetch(`${API_URL}/mascotas`, {
          signal: controller.signal,
        });

        if (!respuesta.ok) {
          throw new Error(`Error ${respuesta.status} al cargar mascotas`);
        }

        const data = await respuesta.json();
        const lista = extraerMascotas(data);
        setMascotas(lista);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(
          "No se pudieron cargar las mascotas desde el servidor. Verificá que el backend esté corriendo."
        );
      } finally {
        setCargando(false);
      }
    };

    obtenerMascotas();
    return () => controller.abort();
  }, []);

  const mascotasFiltradas = mascotas.filter((mascota) => {
    const termino = filtros.termino.trim().toLowerCase();
    const edadTexto =
      mascota.age !== undefined && mascota.age !== null
        ? String(mascota.age).toLowerCase()
        : "";

    const coincideTermino =
      termino === "" ||
      mascota.name?.toLowerCase().includes(termino) ||
      mascota.species?.toLowerCase().includes(termino) ||
      edadTexto.includes(termino);

    const coincideEspecie =
      filtros.especie === "todos" ||
      mascota.species?.toLowerCase() === filtros.especie.toLowerCase();

    const coincideEdad =
      filtros.edad === "todas" ||
      edadTexto.includes(filtros.edad.toLowerCase());

    return coincideTermino && coincideEspecie && coincideEdad;
  });

  return (
    <main className="min-h-screen bg-[#fffbed] px-5 py-12">
      <section className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full bg-[#fff0b5] px-4 py-2 text-sm font-semibold text-[#a85d00]">
            ADOPCIÓN RESPONSABLE
          </span>

          <h1 className="mt-4 text-3xl font-extrabold text-[#29251f] md:text-4xl">
            Encontrá a tu próximo compañero
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-[#756b5b]">
            Cada mascota merece una segunda oportunidad. Conocé sus historias y
            encontrá a tu nuevo mejor amigo.
          </p>

          <div className="mt-6">
            <BarraDeBusqueda onBuscar={setFiltros} />
          </div>
        </div>

        {cargando ? (
          <div className="rounded-2xl border border-[#f0dfa0] bg-white p-10 text-center text-[#756b5b]">
            Cargando mascotas disponibles...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-300 bg-red-50 p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>
          </div>
        ) : mascotasFiltradas.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {mascotasFiltradas.map((mascota) => (
              <TarjetaMascota
                key={mascota._id ?? mascota.id ?? mascota.name}
                mascota={mascota}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#f0dfa0] bg-white p-8 text-center">
            <p className="text-base font-semibold text-[#29251f]">
              {filtros.termino
                ? `No encontramos mascotas que coincidan con "${filtros.termino}".`
                : "No hay mascotas disponibles por el momento."}
            </p>
            {filtros.termino && (
              <button
                type="button"
                onClick={() =>
                  setFiltros({ termino: "", especie: "todos", edad: "todas" })
                }
                className="mt-4 rounded-lg bg-[#f5a000] px-4 py-2 text-sm font-semibold text-[#29251f] transition hover:bg-[#e58e00] cursor-pointer"
              >
                Ver todas las mascotas
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}