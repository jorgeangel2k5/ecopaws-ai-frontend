import { useState } from "react";
import {
  BarraDeBusqueda,
  type FiltrosBusqueda,
} from "../components/barradebusqueda";
import TarjetaMascota from "../components/TarjetaMascota";
import type { Mascota } from "../types/mascota";

const mascotas: Mascota[] = [
  {
    id: "1",
    name: "Firulais",
    species: "perro",
    sex: "macho",
    age: "2 años",
    size: "mediano",
    energyLevel: "alta",
    goodWithKids: true,
    status: "disponible",
    description: "Un compañero juguetón, cariñoso y lleno de energía.",
    images: [{ url: "https://placehold.co/600x400?text=Firulais" }],
    medicalRecord: {
      vaccinated: true,
      neutered: true,
      dewormed: true,
    },
    shelter: "Refugio Central",
  },
  {
    id: "2",
    name: "Luna",
    species: "gato",
    sex: "hembra",
    age: "1 año",
    size: "chico",
    energyLevel: "media",
    goodWithKids: true,
    status: "disponible",
    description: "Una gatita tranquila, dulce y lista para encontrar un hogar.",
    images: [{ url: "https://placehold.co/600x400?text=Luna" }],
    medicalRecord: {
      vaccinated: true,
      neutered: false,
      dewormed: true,
    },
    shelter: "Refugio Central",
  },
];

export default function Adoptar() {
  const [filtros, setFiltros] = useState<FiltrosBusqueda>({
    termino: "",
    especie: "todos",
    edad: "todas",
  });

  const mascotasFiltradas = mascotas.filter((mascota) => {
    const termino = filtros.termino.toLowerCase();

    const coincideTermino =
      termino === "" ||
      mascota.name.toLowerCase().includes(termino) ||
      mascota.species.toLowerCase().includes(termino) ||
      (mascota.age?.toLowerCase().includes(termino) ?? false);

    const coincideEspecie =
      filtros.especie === "todos" ||
      mascota.species.toLowerCase() === filtros.especie.toLowerCase();

    const coincideEdad =
      filtros.edad === "todas" ||
      (mascota.age?.toLowerCase().includes(filtros.edad.toLowerCase()) ??
        false);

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

        {mascotasFiltradas.length > 0 ? (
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
              No encontramos mascotas que coincidan con "{filtros.termino}".
            </p>
            <button
              type="button"
              onClick={() =>
                setFiltros({ termino: "", especie: "todos", edad: "todas" })
              }
              className="mt-4 rounded-lg bg-[#f5a000] px-4 py-2 text-sm font-semibold text-[#29251f] transition hover:bg-[#e58e00] cursor-pointer"
            >
              Ver todas las mascotas
            </button>
          </div>
        )}
      </section>
    </main>
  );
}