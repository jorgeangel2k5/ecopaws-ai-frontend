import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { Mascota } from '../types/mascota';
import ModalSolicitud from '../components/ModalSolicitud';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const capitalizarTexto = (valor?: string) => {
  const limpio = (valor ?? '').trim().replace(/_/g, ' ');
  if (!limpio) return '';
  return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
};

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
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 text-center text-zinc-400">
        Cargando información de la mascota...
      </section>
    );
  }

  if (error || !mascota) {
    return (
      <section className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-300">
          {error || 'No se encontró la mascota.'}
        </p>
        <Link
          to="/adoptar"
          className="mt-5 inline-block rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-zinc-950 hover:bg-amber-400 transition"
        >
          Volver al catálogo
        </Link>
      </section>
    );
  }

  const fotos =
    Array.isArray(mascota.images) && mascota.images.length > 0
      ? mascota.images.filter((img) => Boolean(img?.url))
      : [{ url: 'https://placehold.co/600x400?text=EcoPaws+IA' }];

  const fotoActual = fotos[Math.min(indiceFoto, fotos.length - 1)];

  const irAnterior = () =>
    setIndiceFoto((prev) => (prev === 0 ? fotos.length - 1 : prev - 1));
  const irSiguiente = () =>
    setIndiceFoto((prev) => (prev === fotos.length - 1 ? 0 : prev + 1));

  const shelter = mascota.shelter as string | { name?: string } | undefined;
  const nombreRefugio =
    typeof shelter === 'object' && shelter?.name
      ? shelter.name
      : typeof shelter === 'string' && shelter.trim()
        ? shelter
        : 'Refugio EcoPaws';

  const estaDisponible = String(mascota.status).toLowerCase() === 'disponible';

  const datosClave = [
    { label: 'Tamaño', valor: capitalizarTexto(mascota.size) || '—' },
    { label: 'Energía', valor: capitalizarTexto(mascota.energyLevel) || '—' },
    { label: 'Con niños', valor: mascota.goodWithKids ? 'Apto' : 'No apto' },
    { label: 'Edad', valor: mascota.age?.trim() || '—' },
  ];

  const fichaMedica = [
    { label: 'Vacunado', ok: Boolean(mascota.medicalRecord?.vaccinated) },
    { label: 'Castrado', ok: Boolean(mascota.medicalRecord?.neutered) },
    { label: 'Desparasitado', ok: Boolean(mascota.medicalRecord?.dewormed) },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 py-6 text-white sm:px-6 lg:py-10">
      <Link
        to="/adoptar"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-amber-400 transition"
      >
        ← Volver al catálogo
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Columna izquierda: Foto + Ficha médica */}
        <div className="space-y-5 lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 p-3 shadow-xl">
            <div className="relative overflow-hidden rounded-2xl bg-zinc-950">
              <img
                src={fotoActual.url}
                alt={`${mascota.name} - foto ${indiceFoto + 1}`}
                className="aspect-4/3 w-full object-cover"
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

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">Ficha médica</h2>
              <span className="text-xs text-zinc-400">
                Refugio: <strong className="text-amber-400">{nombreRefugio}</strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {fichaMedica.map((item) => (
                <span
                  key={item.label}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    item.ok
                      ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                      : 'border-zinc-700 bg-zinc-950 text-zinc-400'
                  }`}
                >
                  {item.label}: {item.ok ? 'Sí' : 'No'}
                </span>
              ))}
            </div>

            {mascota.medicalRecord?.notes && (
              <p className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs leading-relaxed text-zinc-300">
                <span className="font-semibold text-zinc-200">Observaciones: </span>
                {mascota.medicalRecord.notes}
              </p>
            )}
          </div>
        </div>

        {/* Columna derecha: Datos principales, historia y botón de acción */}
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                {capitalizarTexto(mascota.species)} · {capitalizarTexto(mascota.sex)}
              </p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {mascota.name}
              </h1>
            </div>

            <span
              className={`rounded-full border px-3.5 py-1 text-xs font-bold ${
                estaDisponible
                  ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/15 text-amber-300'
              }`}
            >
              {formatearEstado(mascota.status)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {datosClave.map((dato) => (
              <div
                key={dato.label}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-3"
              >
                <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  {dato.label}
                </p>
                <p className="mt-1 text-sm font-bold text-white capitalize">
                  {dato.valor}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-bold text-amber-400">Sobre {mascota.name}</h2>
            {mascota.description && (
              <p className="text-sm font-medium leading-relaxed text-zinc-200">
                {mascota.description}
              </p>
            )}
            <p className="text-sm leading-relaxed text-zinc-400 whitespace-pre-line">
              {mascota.story || 'Sin historia disponible.'}
            </p>
          </div>

          <div className="border-t border-zinc-800 pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-zinc-400">
              {estaDisponible
                ? '¿Te gustaría darle un hogar o ser hogar de tránsito?'
                : 'Esta mascota ya no está recibiendo nuevas solicitudes.'}
            </p>
            <button
              type="button"
              disabled={!estaDisponible}
              onClick={() => setModalAbierto(true)}
              className="w-full sm:w-auto rounded-xl bg-amber-500 px-7 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {estaDisponible ? 'Postularme para adoptar' : 'No disponible'}
            </button>
          </div>
        </div>
      </div>

      {(mascota._id || mascota.id) && (
        <ModalSolicitud
          abierto={modalAbierto}
          onCerrar={() => setModalAbierto(false)}
          mascotaId={mascota._id ?? mascota.id!}
          nombreMascota={mascota.name}
        />
      )}
    </section>
  );
}
