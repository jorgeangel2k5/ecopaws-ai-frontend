import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import type { Mascota } from '../types/mascota';
import ModalSolicitud from '../components/ModalSolicitud';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const capitalizarTexto = (valor?: string) => {
  const limpio = (valor ?? '').trim().replace(/_/g, ' ');
  if (!limpio) return '';
  return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
};

const capitalizarPalabras = (valor?: string) =>
  (valor ?? '')
    .trim()
    .replace(/_/g, ' ')
    .replace(/(^|\s)([a-záéíóúñü])/gi, (_match, espacio, letra) =>
      `${espacio}${letra.toUpperCase()}`
    );

const formatearEstado = (estado?: string) => {
  const limpio = (estado ?? '').trim().toLowerCase();
  if (limpio === 'en_transito') return 'En tránsito';
  return capitalizarTexto(limpio);
};

export default function DetalleMascota() {
  const { id } = useParams<{ id: string }>();

  const [mascota, setMascota] = useState<Mascota | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [indiceFoto, setIndiceFoto] = useState(0);

  useEffect(() => {
    const obtenerMascota = async () => {
      try {
        setCargando(true);
        setError('');
        setIndiceFoto(0);

        const respuesta = await fetch(`${API_URL}/mascotas/${id}`);
        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.ok) {
          throw new Error(datos.message || 'Error al obtener la mascota');
        }

        setMascota(datos.mascota);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ocurrió un error');
      } finally {
        setCargando(false);
      }
    };

    if (id) {
      obtenerMascota();
    } else {
      setError('No se proporcionó un ID de mascota');
      setCargando(false);
    }
  }, [id]);

  if (cargando) {
    return <p className="p-6 text-zinc-300">Cargando información de la mascota...</p>;
  }

  if (error) {
    return <p className="p-6 text-rose-400">{error}</p>;
  }

  if (!mascota) {
    return <p className="p-6 text-zinc-300">No se encontró la mascota.</p>;
  }

  const fotos =
    Array.isArray(mascota.images) && mascota.images.length > 0
      ? mascota.images.filter((img) => Boolean(img?.url))
      : [{ url: 'https://placehold.co/600x400?text=EcoPaws+IA' }];

  const fotoActual = fotos[Math.min(indiceFoto, fotos.length - 1)];

  const irAnterior = () => {
    setIndiceFoto((prev) => (prev === 0 ? fotos.length - 1 : prev - 1));
  };

  const irSiguiente = () => {
    setIndiceFoto((prev) => (prev === fotos.length - 1 ? 0 : prev + 1));
  };

  const refugioTexto =
    typeof mascota.shelter === 'string' && mascota.shelter.trim()
      ? capitalizarPalabras(mascota.shelter)
      : 'Información del refugio disponible';

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 text-white sm:px-6 lg:px-8">
      <h1 className="mb-6 text-center text-3xl font-bold text-amber-500 sm:text-4xl">
        {capitalizarPalabras(mascota.name).toUpperCase()}
      </h1>

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 xl:grid-cols-4">
        {/* Pasarela de imágenes */}
        <div className="min-w-0 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl">
          <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
            <img
              src={fotoActual.url}
              alt={`${capitalizarPalabras(mascota.name)} - foto ${indiceFoto + 1}`}
              className="h-72 w-full object-cover"
            />

            {fotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={irAnterior}
                  aria-label="Foto anterior"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-zinc-950/80 px-3 py-1.5 text-sm font-bold text-white hover:bg-amber-500 hover:text-zinc-950 transition cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={irSiguiente}
                  aria-label="Foto siguiente"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-zinc-950/80 px-3 py-1.5 text-sm font-bold text-white hover:bg-amber-500 hover:text-zinc-950 transition cursor-pointer"
                >
                  ›
                </button>
                <span className="absolute bottom-2.5 right-2.5 rounded-full bg-zinc-950/80 px-2.5 py-0.5 text-xs font-semibold text-zinc-200">
                  {indiceFoto + 1} / {fotos.length}
                </span>
              </>
            )}
          </div>

          {fotos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {fotos.map((img, index) => (
                <button
                  key={img.publicId ?? `${img.url}-${index}`}
                  type="button"
                  onClick={() => setIndiceFoto(index)}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border transition cursor-pointer ${
                    index === indiceFoto
                      ? 'border-amber-500 ring-2 ring-amber-500/40'
                      : 'border-zinc-800 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={`Miniatura ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Información general */}
        <div className="flex min-w-0 flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
          <h2 className="text-2xl font-bold text-amber-500">
            Información de la mascota
          </h2>
          <p className="text-base font-semibold">
            Especie:{' '}
            <span className="text-amber-400">
              {capitalizarTexto(mascota.species) || 'No especificada'}
            </span>
          </p>
          <p className="text-base font-semibold">
            Sexo:{' '}
            <span className="text-amber-400">
              {capitalizarTexto(mascota.sex) || 'No especificado'}
            </span>
          </p>
          <p className="text-base font-semibold">
            Edad:{' '}
            <span className="text-amber-400">
              {capitalizarPalabras(mascota.age) || 'No especificada'}
            </span>
          </p>
          <p className="text-base font-semibold">
            Tamaño:{' '}
            <span className="text-amber-400">
              {capitalizarTexto(mascota.size) || 'No especificado'}
            </span>
          </p>
          <p className="text-base font-semibold">
            Nivel de energía:{' '}
            <span className="text-amber-400">
              {capitalizarTexto(mascota.energyLevel) || 'No especificado'}
            </span>
          </p>
          <p className="text-base font-semibold">
            ¿Se lleva bien con niños?:{' '}
            <span className="text-amber-400">
              {mascota.goodWithKids ? 'Sí' : 'No'}
            </span>
          </p>
          <p className="text-base font-semibold">
            Estado:{' '}
            <span className="text-amber-400">
              {formatearEstado(mascota.status) || 'No especificado'}
            </span>
          </p>
        </div>

        {/* Descripción */}
        <div className="flex min-w-0 flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
          <h2 className="text-2xl font-bold text-amber-500">Sobre mí</h2>
          <p className="text-sm leading-relaxed text-zinc-200 wrap-break-word">
            {mascota.description || 'Sin descripción'}
          </p>
          <p className="text-sm leading-relaxed text-zinc-300 wrap-break-word">
            {mascota.story || 'Sin historia disponible'}
          </p>
        </div>

        {/* Refugio y ficha médica */}
        <div className="flex min-w-0 flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
          <h2 className="text-2xl font-bold text-amber-500">Refugio</h2>
          <p className="text-sm text-zinc-300 wrap-break-word">{refugioTexto}</p>
          <hr className="border-zinc-800" />
          <h2 className="text-2xl font-bold text-amber-500">Ficha médica</h2>
          <p className="text-base font-semibold">
            Vacunado:{' '}
            <span className="text-amber-400">
              {mascota.medicalRecord?.vaccinated ? 'Sí' : 'No'}
            </span>
          </p>
          <p className="text-base font-semibold">
            Castrado:{' '}
            <span className="text-amber-400">
              {mascota.medicalRecord?.neutered ? 'Sí' : 'No'}
            </span>
          </p>
          <p className="text-base font-semibold">
            Desparasitado:{' '}
            <span className="text-amber-400">
              {mascota.medicalRecord?.dewormed ? 'Sí' : 'No'}
            </span>
          </p>
          <p className="text-base font-semibold">
            Observaciones:{' '}
            <span className="text-amber-400 wrap-break-word">
              {mascota.medicalRecord?.notes || 'Sin observaciones'}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-8 flex justify-center sm:justify-start">
        <button
          type="button"
          className="w-full rounded-xl bg-amber-500 px-6 py-3.5 font-semibold text-zinc-950 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-400 sm:w-3/4 cursor-pointer"
          onClick={() => setModalAbierto(true)}
        >
          Solicitar adopción
        </button>

        {(mascota._id || mascota.id) && (
          <ModalSolicitud
            abierto={modalAbierto}
            onCerrar={() => setModalAbierto(false)}
            mascotaId={mascota._id ?? mascota.id!}
            nombreMascota={mascota.name}
          />
        )}
      </div>
    </section>
  );
}