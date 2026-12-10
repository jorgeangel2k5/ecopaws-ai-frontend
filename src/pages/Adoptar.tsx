import TarjetaMascota from "../components/TarjetaMascota";
import type { Mascota } from "../types/mascota";

const mascotas: Mascota[] = [
  {
    id: "1",
    nombre: "Firulais",
    especie: "Perro",
    edad: "2 años",
    sexo: "Macho",
    imagen: "https://placehold.co/600x400?text=Firulais",
    estado: "En adopción",
    descripcion: "Un compañero juguetón, cariñoso y lleno de energía.",
  },
  {
    id: "2",
    nombre: "Luna",
    especie: "Gato",
    edad: "1 año",
    sexo: "Hembra",
    imagen: "https://placehold.co/600x400?text=Luna",
    estado: "En adopción",
    descripcion: "Una gatita tranquila, dulce y lista para encontrar un hogar.",
  },
];

export default function Adoptar() {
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
            Cada mascota merece una segunda oportunidad.
            Conocé sus historias y encontrá a tu nuevo mejor amigo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {mascotas.map((mascota) => (
            <TarjetaMascota
              key={mascota.id}
              mascota={mascota}
            />
          ))}
        </div>
      </section>
    </main>
  );
}