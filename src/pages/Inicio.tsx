import { Link } from 'react-router';
import { useEffect, useState } from 'react';

import img1 from '../assets/imagenes/carro.jpg';
import img2 from '../assets/imagenes/carro1.jpg';
import img3 from '../assets/imagenes/carro2.jpg';
import img4 from '../assets/imagenes/carro3.jpg';

const IMAGENES_HERO = [img1, img2, img3, img4];

function Inicio() {
  const [indiceActual, setIndiceActual] = useState(0);

  useEffect(() => {
    if (IMAGENES_HERO.length <= 1) return;

    const intervalo = setInterval(() => {
      setIndiceActual((prev) => (prev + 1) % IMAGENES_HERO.length);
    }, 3500);

    return () => clearInterval(intervalo);
  }, []);

  return (
    <div className="bg-amber-50 text-zinc-900">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 max-w-3xl">
            <span className="inline-block px-3 py-1 mb-6 text-xs font-semibold tracking-wider uppercase rounded-full bg-amber-200/80 text-amber-900 border border-amber-300">
              Adopción responsable y rescate animal
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-zinc-900 leading-tight">
              Un hogar para cada huella,{' '}
              <span className="text-amber-600">una segunda oportunidad.</span>
            </h1>
            <p className="mt-6 text-lg text-zinc-700 leading-relaxed">
              En EcoPaws conectamos mascotas rescatadas con familias comprometidas.
              Explorá perfiles verificados, conocé sus historias y encontrá a tu
              próximo compañero de vida.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/adoptar"
                className="px-6 py-3.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold hover:bg-amber-400 shadow-sm transition-colors"
              >
                Conocer mascotas en adopción
              </Link>

              <Link
                to="/como-ayudar"
                className="px-6 py-3.5 rounded-xl bg-white text-zinc-900 font-semibold border border-amber-300 hover:bg-amber-100 hover:border-amber-400 shadow-sm transition-colors"
              >
                Quiero colaborar
              </Link>
            </div>
          </div>

          {/* Carrusel automático de 4 imágenes a la derecha con transición */}
          <div className="lg:col-span-5">
            <div className="relative w-full rounded-2xl bg-amber-100 border-2 border-amber-200 overflow-hidden aspect-4/3 shadow-md">
              {IMAGENES_HERO.map((imagen, idx) => {
                const estaActiva = idx === indiceActual;

                return (
                  <img
                    key={idx}
                    src={imagen}
                    alt={`Mascota ${idx + 1}`}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out ${
                      estaActiva
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-105 pointer-events-none'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Pilares del refugio */}
      <section className="border-y border-amber-400 bg-amber-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-300 shadow-xs">
              <p className="text-lg md:text-xl font-extrabold text-amber-700">
                Cuidado integral
              </p>
              <p className="mt-2 text-sm text-zinc-700">
                Atención veterinaria, vacunación y rehabilitación antes de cada
                adopción.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-300 shadow-xs">
              <p className="text-lg md:text-xl font-extrabold text-amber-700">
                Adopción consciente
              </p>
              <p className="mt-2 text-sm text-zinc-700">
                Evaluamos el entorno y rutina de cada familia para lograr vínculos
                duraderos.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-300 shadow-xs">
              <p className="text-lg md:text-xl font-extrabold text-amber-700">
                Acompañamiento real
              </p>
              <p className="mt-2 text-sm text-zinc-700">
                Seguimiento cercano y asesoramiento durante toda la etapa de
                adaptación.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-bold text-zinc-900">
            ¿Cómo funciona el proceso?
          </h2>
          <p className="mt-3 text-zinc-700">
            Hacemos que adoptar o ayudar sea claro, seguro y transparente.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-amber-100/80 border border-amber-200 shadow-xs">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-amber-500 text-zinc-950 font-bold mb-4">
              1
            </span>
            <h3 className="text-lg font-semibold text-zinc-900">
              Explorá los perfiles
            </h3>
            <p className="mt-2 text-sm text-zinc-700 leading-relaxed">
              Filtrá por tamaño, edad o temperamento para encontrar una mascota
              compatible con tu estilo de vida y hogar.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-amber-100/80 border border-amber-200 shadow-xs">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-amber-500 text-zinc-950 font-bold mb-4">
              2
            </span>
            <h3 className="text-lg font-semibold text-zinc-900">
              Postulate y conocela
            </h3>
            <p className="mt-2 text-sm text-zinc-700 leading-relaxed">
              Completá el formulario de contacto desde el detalle de la mascota
              y coordiná un encuentro con nuestro equipo.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-amber-100/80 border border-amber-200 shadow-xs">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-amber-500 text-zinc-950 font-bold mb-4">
              3
            </span>
            <h3 className="text-lg font-semibold text-zinc-900">
              Dale la bienvenida
            </h3>
            <p className="mt-2 text-sm text-zinc-700 leading-relaxed">
              Formalizamos la adopción responsable y te acompañamos durante los
              primeros meses de adaptación.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl bg-amber-100 border border-amber-300 shadow-sm p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-2xl md:text-3xl font-bold text-zinc-900">
              ¿No podés adoptar ahora pero querés ayudar?
            </h2>
            <p className="mt-3 text-zinc-700">
              Tu aporte sostiene alimentación, vacunas y rescates de urgencia.
              También podés sumarte como hogar de tránsito o voluntario.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 shrink-0">
            <Link
              to="/donar"
              className="px-6 py-3 rounded-xl bg-amber-500 text-zinc-950 font-semibold hover:bg-amber-400 shadow-sm transition-colors"
            >
              Hacer una donación
            </Link>
            <Link
              to="/como-ayudar"
              className="px-6 py-3 rounded-xl bg-white text-zinc-900 font-semibold border border-amber-300 hover:bg-amber-50 hover:border-amber-400 transition-colors"
            >
              Quiero Colaborar
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Inicio;