import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type {
  Mascota,
  EspecieMascota,
  SexoMascota,
  TamanoMascota,
  NivelEnergia,
  EstadoMascota,
} from '../types/mascota';
import type { Solicitud, EstadoSolicitud } from '../types/solicitud';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const SUBIR_IMG_BASE_URL = `${API_URL}/subir-img`;

const capitalizarPrimera = (texto: string) => {
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

const capitalizarPalabras = (texto: string) =>
  texto.replace(/(^|\s)([a-záéíóúñü])/gi, (_match, espacio, letra) =>
    `${espacio}${letra.toUpperCase()}`
  );

const capitalizarOraciones = (texto: string) =>
  texto.replace(/(^\s*|[.!?]\s+)([a-záéíóúñü])/g, (_match, prefijo, letra) =>
    `${prefijo}${letra.toUpperCase()}`
  );

const normalizarMinuscula = <T extends string>(valor: string | undefined, fallback: T): T => {
  const limpio = (valor ?? '').trim().toLowerCase();
  return (limpio || fallback) as T;
};

interface FormMascotaState {
  name: string;
  species: EspecieMascota;
  sex: SexoMascota;
  age: string;
  size: TamanoMascota;
  energyLevel: NivelEnergia;
  goodWithKids: boolean;
  status: EstadoMascota;
  description: string;
  story: string;
  imageUrl: string;
  imagePublicId?: string;
  vaccinated: boolean;
  neutered: boolean;
  dewormed: boolean;
  medicalNotes: string;
  shelter: string;
}

const FORM_VACIO: FormMascotaState = {
  name: '',
  species: 'perro' as EspecieMascota,
  sex: 'macho' as SexoMascota,
  age: '',
  size: 'mediano' as TamanoMascota,
  energyLevel: 'media' as NivelEnergia,
  goodWithKids: false,
  status: 'disponible' as EstadoMascota,
  description: '',
  story: '',
  imageUrl: '',
  imagePublicId: undefined,
  vaccinated: false,
  neutered: false,
  dewormed: false,
  medicalNotes: '',
  shelter: '',
};

export default function Administracion() {
  const { token, usuario } = useAuth();

  const [pestanaActiva, setPestanaActiva] = useState<'mascotas' | 'solicitudes'>('mascotas');

  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [generandoHistoria, setGenerandoHistoria] = useState(false);
  const [mensajeIA, setMensajeIA] = useState<string | null>(null);

  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [mensajeImagen, setMensajeImagen] = useState<string | null>(null);

  const [busqueda, setBusqueda] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'todos' | EstadoMascota>('todos');
  const [filtroSolicitud, setFiltroSolicitud] = useState<'todas' | EstadoSolicitud>('todas');

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<FormMascotaState>(FORM_VACIO);

  const [mascotaAEliminar, setMascotaAEliminar] = useState<Mascota | null>(null);
  const [eliminandoMascota, setEliminandoMascota] = useState(false);

  const getMascotaId = (m: Mascota) => m._id ?? m.id ?? '';
  const getSolicitudId = (s: Solicitud) => s._id ?? s.id ?? '';

  useEffect(() => {
    let cancelado = false;

    async function cargarDatos() {
      setCargando(true);
      const authHeaders: HeadersInit = token
        ? { Authorization: `Bearer ${token}` }
        : {};

      try {
        const [resMascotas, resSolicitudes] = await Promise.all([
          fetch(`${API_URL}/mascotas`),
          fetch(`${API_URL}/solicitudes/refugio`, { headers: authHeaders }),
        ]);

        if (cancelado) return;

        if (resMascotas.ok) {
          const dataMascotas = await resMascotas.json();
          const listaMascotas = Array.isArray(dataMascotas)
            ? dataMascotas
            : dataMascotas.mascotas ?? dataMascotas.data ?? [];
          setMascotas(listaMascotas);
        }

        if (resSolicitudes.ok) {
          const dataSolicitudes = await resSolicitudes.json();
          const listaSolicitudes = Array.isArray(dataSolicitudes)
            ? dataSolicitudes
            : dataSolicitudes.solicitudes ?? dataSolicitudes.data ?? [];
          setSolicitudes(listaSolicitudes);
        }
      } catch {
        // Error de red al sincronizar
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    cargarDatos();
    return () => {
      cancelado = true;
    };
  }, [token]);

  const mascotasFiltradas = mascotas.filter((m) => {
    const q = busqueda.toLowerCase();
    const coincideTexto =
      m.name.toLowerCase().includes(q) || m.species.toLowerCase().includes(q);
    const coincideEstado =
      filtroStatus === 'todos' || m.status.toLowerCase() === filtroStatus.toLowerCase();
    return coincideTexto && coincideEstado;
  });

  const solicitudesFiltradas = solicitudes.filter((s) =>
    filtroSolicitud === 'todas' ? true : s.estado === filtroSolicitud
  );

  const limpiarMensajesFormulario = () => {
    setMensajeIA(null);
    setMensajeImagen(null);
    setArchivoImagen(null);
  };

  const abrirCrear = () => {
    setEditandoId(null);
    setForm(FORM_VACIO);
    limpiarMensajesFormulario();
    setMostrarFormulario(true);
  };

  const abrirEditar = (m: Mascota) => {
    setEditandoId(getMascotaId(m));
    setForm({
      name: capitalizarPrimera(m.name ?? ''),
      species: normalizarMinuscula<EspecieMascota>(m.species, 'perro' as EspecieMascota),
      sex: normalizarMinuscula<SexoMascota>(m.sex, 'macho' as SexoMascota),
      age: capitalizarPalabras(m.age ?? ''),
      size: normalizarMinuscula<TamanoMascota>(m.size, 'mediano' as TamanoMascota),
      energyLevel: normalizarMinuscula<NivelEnergia>(m.energyLevel, 'media' as NivelEnergia),
      goodWithKids: Boolean(m.goodWithKids),
      status: normalizarMinuscula<EstadoMascota>(m.status, 'disponible' as EstadoMascota),
      description: m.description ?? '',
      story: m.story ?? '',
      imageUrl: m.images?.[0]?.url ?? '',
      imagePublicId: m.images?.[0]?.publicId,
      vaccinated: m.medicalRecord?.vaccinated ?? false,
      neutered: m.medicalRecord?.neutered ?? false,
      dewormed: m.medicalRecord?.dewormed ?? false,
      medicalNotes: capitalizarOraciones(m.medicalRecord?.notes ?? ''),
      shelter: typeof m.shelter === 'string' ? m.shelter : usuario?._id ?? '',
    });
    limpiarMensajesFormulario();
    setMostrarFormulario(true);
  };

  const handleSeleccionarArchivo = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0] ?? null;
    setArchivoImagen(archivo);
    setMensajeImagen(null);
  };

  const handleSubirACloudinary = async () => {
    if (!archivoImagen) {
      setMensajeImagen('Seleccioná una imagen antes de subir.');
      return;
    }

    if (!token) {
      setMensajeImagen('Iniciá sesión como administrador para subir imágenes.');
      return;
    }

    setSubiendoImagen(true);
    setMensajeImagen(null);

    try {
      const formData = new FormData();
      formData.append('imagenes', archivoImagen);

      const res = await fetch(SUBIR_IMG_BASE_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.ok === false) {
        setMensajeImagen(data.message || 'Error al subir la imagen al servidor.');
        return;
      }

      const primeraImagen = Array.isArray(data.images) ? data.images[0] : undefined;
      const urlSubida = primeraImagen?.url ?? data.url;
      const publicId = primeraImagen?.publicId ?? data.publicId;

      if (typeof urlSubida !== 'string' || !urlSubida.trim()) {
        setMensajeImagen('El servidor no devolvió una URL de imagen válida.');
        return;
      }

      setForm((prev) => ({
        ...prev,
        imageUrl: urlSubida.trim(),
        imagePublicId: typeof publicId === 'string' ? publicId : undefined,
      }));

      if (Array.isArray(data.images)) {
        setMascotas((prev) =>
          prev.map((m) =>
            getMascotaId(m) === editandoId ? { ...m, images: data.images } : m
          )
        );
      }

      setMensajeImagen('Imagen subida a Cloudinary y guardada en la mascota.');
    } catch {
      setMensajeImagen('No se pudo conectar con el servicio de subida.');
    } finally {
      setSubiendoImagen(false);
    }
  };

  const handleGenerarHistoriaIA = async () => {
    if (!form.name.trim() || !form.species.trim()) {
      setMensajeIA('Completá nombre y especie para generar la historia.');
      return;
    }

    if (!token) {
      setMensajeIA('Iniciá sesión como administrador para usar el asistente de IA.');
      return;
    }

    setGenerandoHistoria(true);
    setMensajeIA(null);

    const rasgosMascota = {
      name: capitalizarPrimera(form.name.trim()),
      species: String(form.species).toLowerCase(),
      sex: String(form.sex).toLowerCase(),
      age: form.age.trim() ? capitalizarPalabras(form.age.trim()) : undefined,
      size: String(form.size).toLowerCase(),
      energyLevel: String(form.energyLevel).toLowerCase(),
      goodWithKids: form.goodWithKids,
      medicalRecord: {
        vaccinated: form.vaccinated,
        neutered: form.neutered,
        dewormed: form.dewormed,
        notes: form.medicalNotes.trim()
          ? capitalizarOraciones(form.medicalNotes.trim())
          : undefined,
      },
    };

    try {
      const res = await fetch(`${API_URL}/ia/historia-mascota`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(rasgosMascota),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.ok === false) {
        setMensajeIA(data.message || 'No se pudo generar la historia con IA.');
        return;
      }

      setForm((prev) => ({
        ...prev,
        description:
          typeof data.description === 'string' && data.description.trim()
            ? data.description.trim()
            : prev.description,
        story:
          typeof data.story === 'string' && data.story.trim()
            ? data.story.trim()
            : prev.story,
      }));
      setMensajeIA('Descripción e historia generadas desde el backend.');
    } catch {
      setMensajeIA('Error de red al consultar el endpoint de IA.');
    } finally {
      setGenerandoHistoria(false);
    }
  };

  const handleGuardar = async (e: FormEvent) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.age.trim() ||
      !form.imageUrl.trim() ||
      !form.description.trim() ||
      !form.story.trim()
    ) {
      alert('Completá todos los campos obligatorios (incluida la imagen).');
      return;
    }

    if (!token) {
      alert('Necesitás iniciar sesión como administrador para guardar.');
      return;
    }

    const imagenPayload = form.imagePublicId
      ? { url: form.imageUrl.trim(), publicId: form.imagePublicId }
      : { url: form.imageUrl.trim() };

    const nombreCorregido = capitalizarPrimera(form.name.trim());
    const edadCorregida = capitalizarPalabras(form.age.trim());
    const descripcionCorregida = form.description.trim();
    const historiaCorregida = form.story.trim();
    const notasMedicasCorregidas = form.medicalNotes.trim()
      ? capitalizarOraciones(form.medicalNotes.trim())
      : undefined;

    const especieNormalizada = String(form.species).toLowerCase();
    const sexoNormalizado = String(form.sex).toLowerCase();
    const tamanoNormalizado = String(form.size).toLowerCase();
    const energiaNormalizada = String(form.energyLevel).toLowerCase();
    const estadoNormalizado = String(form.status).toLowerCase();

    const payload: Record<string, unknown> = {
      name: nombreCorregido,
      species: especieNormalizada,
      sex: sexoNormalizado,
      age: edadCorregida,
      size: tamanoNormalizado,
      energyLevel: energiaNormalizada,
      goodWithKids: form.goodWithKids,
      status: estadoNormalizado,
      description: descripcionCorregida,
      story: historiaCorregida,
      images: [imagenPayload],
      medicalRecord: {
        vaccinated: form.vaccinated,
        neutered: form.neutered,
        dewormed: form.dewormed,
        notes: notasMedicasCorregidas,
      },
    };

    const shelterValue = form.shelter.trim() || usuario?._id;
    if (shelterValue) {
      payload.shelter = shelterValue;
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    setGuardando(true);

    try {
      const endpoint = editandoId
        ? `${API_URL}/mascotas/${editandoId}`
        : `${API_URL}/mascotas`;
      const method = editandoId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detalleError =
          Array.isArray(data.errores) && data.errores.length > 0
            ? data.errores.map((item: { msg?: string; message?: string }) => item.msg ?? item.message).filter(Boolean).join('\n')
            : Array.isArray(data.errors) && data.errors.length > 0
              ? data.errors.map((item: { msg?: string; message?: string }) => item.msg ?? item.message).filter(Boolean).join('\n')
              : '';
        const mensajeBase = data.message || data.mensaje || 'No se pudo guardar la mascota.';
        alert(detalleError ? `${mensajeBase}:\n${detalleError}` : mensajeBase);
        return;
      }

      const rawMascota = data.mascota ?? data.mascotaActualizada ?? data;
      const mascotaGuardada: Mascota = {
        ...rawMascota,
        name:
          typeof rawMascota?.name === 'string' && rawMascota.name.trim()
            ? capitalizarPrimera(rawMascota.name)
            : nombreCorregido,
        species: normalizarMinuscula<EspecieMascota>(
          rawMascota?.species,
          especieNormalizada as EspecieMascota
        ),
        sex: normalizarMinuscula<SexoMascota>(
          rawMascota?.sex,
          sexoNormalizado as SexoMascota
        ),
        age:
          typeof rawMascota?.age === 'string' && rawMascota.age.trim()
            ? capitalizarPalabras(rawMascota.age)
            : edadCorregida,
        size: normalizarMinuscula<TamanoMascota>(
          rawMascota?.size,
          tamanoNormalizado as TamanoMascota
        ),
        energyLevel: normalizarMinuscula<NivelEnergia>(
          rawMascota?.energyLevel,
          energiaNormalizada as NivelEnergia
        ),
        status: normalizarMinuscula<EstadoMascota>(
          rawMascota?.status,
          estadoNormalizado as EstadoMascota
        ),
        description:
          typeof rawMascota?.description === 'string' && rawMascota.description.trim()
            ? rawMascota.description
            : descripcionCorregida,
        story:
          typeof rawMascota?.story === 'string' && rawMascota.story.trim()
            ? rawMascota.story
            : historiaCorregida,
      };

      if (editandoId) {
        setMascotas((prev) =>
          prev.map((m) => (getMascotaId(m) === editandoId ? mascotaGuardada : m))
        );
      } else {
        setMascotas((prev) => [mascotaGuardada, ...prev]);
      }

      setMostrarFormulario(false);
      setEditandoId(null);
      setForm(FORM_VACIO);
      limpiarMensajesFormulario();
    } catch {
      alert('Error de conexión al guardar la mascota.');
    } finally {
      setGuardando(false);
    }
  };

  const solicitarEliminar = (m: Mascota) => {
    if (!token) return;
    setMascotaAEliminar(m);
  };

  const cancelarEliminar = () => {
    if (eliminandoMascota) return;
    setMascotaAEliminar(null);
  };

  const confirmarEliminar = async () => {
    if (!mascotaAEliminar || !token) return;

    const id = getMascotaId(mascotaAEliminar);
    setEliminandoMascota(true);

    try {
      const res = await fetch(`${API_URL}/mascotas/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMascotas((prev) => prev.filter((item) => getMascotaId(item) !== id));
        setMascotaAEliminar(null);
      }
    } catch {
      // Error de red
    } finally {
      setEliminandoMascota(false);
    }
  };

  const cambiarEstadoSolicitud = async (id: string, estado: EstadoSolicitud) => {
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/solicitudes/${id}/revision`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado }),
      });

      if (!res.ok) return;

      const solicitudActual = solicitudes.find((s) => getSolicitudId(s) === id);

      setSolicitudes((prev) =>
        prev.map((s) => (getSolicitudId(s) === id ? { ...s, estado } : s))
      );

      if (
        estado === 'aprobada' &&
        solicitudActual?.tipoSolicitud === 'adopcion' &&
        solicitudActual.mascotaId
      ) {
        const mascotaId = solicitudActual.mascotaId;

        const resMascota = await fetch(`${API_URL}/mascotas/${mascotaId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: 'adoptada' }),
        });

        if (resMascota.ok) {
          setMascotas((prev) =>
            prev.map((m) =>
              getMascotaId(m) === mascotaId ? { ...m, status: 'adoptada' } : m
            )
          );
        }
      }
    } catch {
      // Error de red
    }
  };

  const obtenerNombreMascota = (mascotaId: string) => {
    const encontrada = mascotas.find((m) => getMascotaId(m) === mascotaId);
    return encontrada ? `${encontrada.name} (${encontrada.species})` : `ID: ${mascotaId}`;
  };

  const badgeStatus = (status: EstadoMascota) => {
    switch (String(status).toLowerCase()) {
      case 'disponible':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'en_transito':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'adoptada':
        return 'bg-zinc-800 text-zinc-300 border-zinc-700';
      default:
        return 'bg-zinc-800 text-zinc-300 border-zinc-700';
    }
  };

  const badgeSolicitud = (estado: EstadoSolicitud) => {
    switch (estado) {
      case 'pendiente':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'aprobada':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'rechazada':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    }
  };

  return (
    <section className="min-h-screen bg-zinc-950 py-8 px-4 sm:px-6 lg:px-8 text-white">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-5">
          <div>
            <h1 className="text-3xl font-bold text-amber-500">Panel de Administración</h1>
            <p className="text-sm text-zinc-400 mt-1">
              Gestión de mascotas y solicitudes conectada al backend.
            </p>
          </div>
          {pestanaActiva === 'mascotas' && (
            <button
              type="button"
              onClick={abrirCrear}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              + Nueva Mascota
            </button>
          )}
        </div>

        {cargando && (
          <p className="text-sm text-zinc-400">Sincronizando datos con el backend...</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Total Mascotas
            </p>
            <p className="text-2xl font-bold text-amber-500 mt-1">{mascotas.length}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Disponibles
            </p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {mascotas.filter((m) => String(m.status).toLowerCase() === 'disponible').length}
            </p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Solicitudes Pendientes
            </p>
            <p className="text-2xl font-bold text-amber-400 mt-1">
              {solicitudes.filter((s) => s.estado === 'pendiente').length}
            </p>
          </div>
        </div>

        <div className="flex gap-2 border-b border-zinc-800">
          <button
            type="button"
            onClick={() => setPestanaActiva('mascotas')}
            className={`px-5 py-2.5 font-semibold text-sm rounded-t-xl transition-colors cursor-pointer ${
              pestanaActiva === 'mascotas'
                ? 'bg-amber-500 text-zinc-950'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-b-0 border-zinc-800'
            }`}
          >
            Mascotas ({mascotas.length})
          </button>
          <button
            type="button"
            onClick={() => setPestanaActiva('solicitudes')}
            className={`px-5 py-2.5 font-semibold text-sm rounded-t-xl transition-colors cursor-pointer ${
              pestanaActiva === 'solicitudes'
                ? 'bg-amber-500 text-zinc-950'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-b-0 border-zinc-800'
            }`}
          >
            Solicitudes ({solicitudes.length})
          </button>
        </div>

        {pestanaActiva === 'mascotas' && (
          <div className="space-y-6">
            {mostrarFormulario && (
              <form
                onSubmit={handleGuardar}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <h2 className="text-lg font-bold text-amber-500">
                    {editandoId ? 'Editar Mascota' : 'Nueva Mascota'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMostrarFormulario(false)}
                    className="text-sm text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Cerrar ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: capitalizarPrimera(e.target.value) })
                      }
                      placeholder="Ej: Lunita"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Especie *
                    </label>
                    <select
                      required
                      value={form.species}
                      onChange={(e) =>
                        setForm({ ...form, species: e.target.value as EspecieMascota })
                      }
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="perro">Perro</option>
                      <option value="gato">Gato</option>
                      <option value="otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Sexo *
                    </label>
                    <select
                      required
                      value={form.sex}
                      onChange={(e) => setForm({ ...form, sex: e.target.value as SexoMascota })}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="macho">Macho</option>
                      <option value="hembra">Hembra</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Edad *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.age}
                      onChange={(e) =>
                        setForm({ ...form, age: capitalizarPalabras(e.target.value) })
                      }
                      placeholder="Ej: 2 Años"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Tamaño *
                    </label>
                    <select
                      required
                      value={form.size}
                      onChange={(e) => setForm({ ...form, size: e.target.value as TamanoMascota })}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="chico">Chico</option>
                      <option value="mediano">Mediano</option>
                      <option value="grande">Grande</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Energía *
                    </label>
                    <select
                      required
                      value={form.energyLevel}
                      onChange={(e) =>
                        setForm({ ...form, energyLevel: e.target.value as NivelEnergia })
                      }
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="baja">Baja</option>
                      <option value="media">Media</option>
                      <option value="alta">Alta</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Estado *
                    </label>
                    <select
                      required
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as EstadoMascota })
                      }
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="disponible">Disponible</option>
                      <option value="en_transito">En tránsito</option>
                      <option value="adoptada">Adoptada</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Imagen *
                    </label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        onChange={handleSeleccionarArchivo}
                        className="w-full text-xs text-zinc-400 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:bg-amber-500/15 file:text-amber-400 file:font-semibold hover:file:bg-amber-500/25 cursor-pointer"
                      />
                      <button
                        type="button"
                        disabled={!archivoImagen || subiendoImagen || guardando}
                        onClick={handleSubirACloudinary}
                        className="w-full px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-50 text-amber-400 font-semibold text-xs border border-amber-500/30 transition-colors cursor-pointer"
                      >
                        {subiendoImagen ? 'Subiendo...' : '☁️ Adjuntar a Cloudinary'}
                      </button>
                    </div>
                  </div>
                </div>

                {(form.imageUrl || archivoImagen || mensajeImagen) && (
                  <div className="flex flex-wrap items-center gap-3 bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                    {form.imageUrl && (
                      <img
                        src={form.imageUrl}
                        alt="Imagen de mascota"
                        className="w-14 h-14 rounded-xl object-cover border border-zinc-700"
                      />
                    )}
                    <div className="text-xs space-y-1">
                      <p className="font-medium text-zinc-200">
                        {archivoImagen ? `Archivo: ${archivoImagen.name}` : 'Imagen vinculada'}
                      </p>
                      {mensajeImagen && (
                        <p className="font-medium text-amber-400">{mensajeImagen}</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-zinc-400">
                    Generá descripción e historia con el backend a partir de los rasgos cargados.
                  </span>
                  <button
                    type="button"
                    disabled={generandoHistoria || guardando}
                    onClick={handleGenerarHistoriaIA}
                    className="px-4 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-50 text-amber-400 font-semibold text-xs border border-amber-500/30 transition-colors cursor-pointer"
                  >
                    {generandoHistoria ? 'Generando con IA...' : '✨ Generar historia con IA'}
                  </button>
                </div>

                {mensajeIA && (
                  <p className="text-xs font-medium text-amber-400 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2">
                    {mensajeIA}
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Descripción corta *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Resumen breve de su personalidad y necesidades..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Historia *
                    </label>
                    <textarea
                      required
                      rows={8}
                      value={form.story}
                      onChange={(e) => setForm({ ...form, story: e.target.value })}
                      placeholder="Historia de rescate y evolución..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Ficha médica y convivencia
                  </p>
                  <div className="flex flex-wrap gap-5 text-sm text-zinc-200">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.goodWithKids}
                        onChange={(e) => setForm({ ...form, goodWithKids: e.target.checked })}
                        className="rounded accent-amber-500"
                      />
                      <span>Apto con niños</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.vaccinated}
                        onChange={(e) => setForm({ ...form, vaccinated: e.target.checked })}
                        className="rounded accent-amber-500"
                      />
                      <span>Vacunado</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.neutered}
                        onChange={(e) => setForm({ ...form, neutered: e.target.checked })}
                        className="rounded accent-amber-500"
                      />
                      <span>Castrado</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.dewormed}
                        onChange={(e) => setForm({ ...form, dewormed: e.target.checked })}
                        className="rounded accent-amber-500"
                      />
                      <span>Desparasitado</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">
                      Notas médicas
                    </label>
                    <input
                      type="text"
                      value={form.medicalNotes}
                      onChange={(e) =>
                        setForm({ ...form, medicalNotes: capitalizarOraciones(e.target.value) })
                      }
                      placeholder="Controles, medicación o aclaraciones..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMostrarFormulario(false);
                      setEditandoId(null);
                      limpiarMensajesFormulario();
                    }}
                    className="px-4 py-2 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando}
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                  >
                    {guardando ? 'Guardando...' : 'Guardar Mascota'}
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre o especie..."
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
              <select
                value={filtroStatus}
                onChange={(e) =>
                  setFiltroStatus(e.target.value as 'todos' | EstadoMascota)
                }
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="todos">Todos los estados</option>
                <option value="disponible">Disponible</option>
                <option value="en_transito">En tránsito</option>
                <option value="adoptada">Adoptada</option>
              </select>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-x-auto shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                    <th className="py-3.5 px-4">Mascota</th>
                    <th className="py-3.5 px-4">Especie</th>
                    <th className="py-3.5 px-4">Edad</th>
                    <th className="py-3.5 px-4">Estado</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 text-sm">
                  {mascotasFiltradas.map((m) => {
                    const id = getMascotaId(m);
                    return (
                      <tr key={id || m.name} className="hover:bg-zinc-800/40">
                        <td className="py-3 px-4 font-semibold text-white">
                          <div className="flex items-center gap-3">
                            {m.images?.[0]?.url && (
                              <img
                                src={m.images[0].url}
                                alt={m.name}
                                className="w-10 h-10 rounded-lg object-cover border border-zinc-700 shrink-0"
                              />
                            )}
                            <span>{m.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-zinc-300 capitalize">{m.species}</td>
                        <td className="py-3 px-4 text-zinc-300">{m.age}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStatus(
                              m.status
                            )}`}
                          >
                            {m.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => abrirEditar(m)}
                            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => solicitarEliminar(m)}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {mascotasFiltradas.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 px-4 text-center text-zinc-400">
                        No hay mascotas que coincidan con el filtro.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {pestanaActiva === 'solicitudes' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-zinc-400">
                Revisá las postulaciones de adopción y hogar de tránsito.
              </p>
              <select
                value={filtroSolicitud}
                onChange={(e) =>
                  setFiltroSolicitud(e.target.value as 'todas' | EstadoSolicitud)
                }
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="todas">Todas las solicitudes</option>
                <option value="pendiente">Pendientes</option>
                <option value="aprobada">Aprobadas</option>
                <option value="rechazada">Rechazadas</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {solicitudesFiltradas.map((sol) => {
                const id = getSolicitudId(sol);
                return (
                  <div
                    key={id}
                    className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                          {sol.tipoSolicitud === 'adopcion' ? 'Adopción' : 'Hogar de tránsito'}
                        </p>
                        <h3 className="text-base font-bold text-white mt-0.5">
                          {obtenerNombreMascota(sol.mascotaId)}
                        </h3>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeSolicitud(
                          sol.estado
                        )}`}
                      >
                        {sol.estado}
                      </span>
                    </div>

                    <div className="text-xs text-zinc-300 space-y-1 bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                      <p>
                        <span className="text-zinc-400">Vivienda:</span>{' '}
                        <span className="capitalize">{sol.vivienda}</span> ·{' '}
                        {sol.patioObalcon ? 'Con patio/balcón cerrado' : 'Sin patio/balcón cerrado'}
                      </p>
                      <p>
                        <span className="text-zinc-400">Otras mascotas:</span>{' '}
                        {sol.tieneMascotas ? 'Sí' : 'No'}
                      </p>
                      <p className="pt-1 text-zinc-200">
                        <span className="text-zinc-400">Motivo:</span> {sol.motivoAdopcion}
                      </p>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => cambiarEstadoSolicitud(id, 'rechazada')}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Rechazar
                      </button>
                      <button
                        type="button"
                        onClick={() => cambiarEstadoSolicitud(id, 'aprobada')}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Aprobar
                      </button>
                    </div>
                  </div>
                );
              })}

              {solicitudesFiltradas.length === 0 && (
                <div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-sm text-zinc-400">
                  No hay solicitudes en este estado.
                </div>
              )}
            </div>
          </div>
        )}

        {mascotaAEliminar && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 px-4 backdrop-blur-xs"
            onClick={cancelarEliminar}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-white">Eliminar mascota</h3>
              <p className="text-sm text-zinc-400">
                ¿Seguro que querés eliminar a{' '}
                <span className="font-semibold text-white">{mascotaAEliminar.name}</span>?
                Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={eliminandoMascota}
                  onClick={cancelarEliminar}
                  className="px-4 py-2 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={eliminandoMascota}
                  onClick={confirmarEliminar}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
                >
                  {eliminandoMascota ? 'Eliminando...' : 'Eliminar'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}