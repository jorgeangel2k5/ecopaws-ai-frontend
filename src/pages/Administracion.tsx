import { useEffect, useState, type FormEvent } from 'react';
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

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
  vaccinated: boolean;
  neutered: boolean;
  dewormed: boolean;
  medicalNotes: string;
  shelter: string;
}

const FORM_VACIO: FormMascotaState = {
  name: '',
  species: 'perro',
  sex: 'macho',
  age: '',
  size: 'mediano',
  energyLevel: 'media',
  goodWithKids: false,
  status: 'disponible',
  description: '',
  story: '',
  imageUrl: '',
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

  const [busqueda, setBusqueda] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'todos' | EstadoMascota>('todos');
  const [filtroSolicitud, setFiltroSolicitud] = useState<'todas' | EstadoSolicitud>('todas');

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<FormMascotaState>(FORM_VACIO);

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
        // Sin datos locales ni aviso de error de conexión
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
    const coincideEstado = filtroStatus === 'todos' || m.status === filtroStatus;
    return coincideTexto && coincideEstado;
  });

  const solicitudesFiltradas = solicitudes.filter((s) =>
    filtroSolicitud === 'todas' ? true : s.estado === filtroSolicitud
  );

  const abrirCrear = () => {
    setEditandoId(null);
    setForm(FORM_VACIO);
    setMostrarFormulario(true);
  };

  const abrirEditar = (m: Mascota) => {
    setEditandoId(getMascotaId(m));
    setForm({
      name: m.name,
      species: m.species,
      sex: m.sex,
      age: m.age ?? '',
      size: m.size,
      energyLevel: m.energyLevel,
      goodWithKids: m.goodWithKids,
      status: m.status,
      description: m.description ?? '',
      story: m.story ?? '',
      imageUrl: m.images?.[0]?.url ?? '',
      vaccinated: m.medicalRecord?.vaccinated ?? false,
      neutered: m.medicalRecord?.neutered ?? false,
      dewormed: m.medicalRecord?.dewormed ?? false,
      medicalNotes: m.medicalRecord?.notes ?? '',
      shelter:
        typeof m.shelter === 'string'
          ? m.shelter
          : usuario?._id ?? '',
    });
    setMostrarFormulario(true);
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
      alert('Completá todos los campos obligatorios de la mascota.');
      return;
    }

    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      species: form.species,
      sex: form.sex,
      age: form.age.trim(),
      size: form.size,
      energyLevel: form.energyLevel,
      goodWithKids: form.goodWithKids,
      status: form.status,
      description: form.description.trim(),
      story: form.story.trim(),
      images: [{ url: form.imageUrl.trim() }],
      medicalRecord: {
        vaccinated: form.vaccinated,
        neutered: form.neutered,
        dewormed: form.dewormed,
        notes: form.medicalNotes.trim() || undefined,
      },
    };

    const shelterValue = form.shelter.trim() || usuario?._id;
    if (shelterValue) {
      payload.shelter = shelterValue;
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    setGuardando(true);

    try {
      if (editandoId) {
        const res = await fetch(`${API_URL}/mascotas/${editandoId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          const actualizada: Mascota = data.mascota ?? data;
          setMascotas((prev) =>
            prev.map((m) => (getMascotaId(m) === editandoId ? actualizada : m))
          );
        }
      } else {
        const res = await fetch(`${API_URL}/mascotas`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          const creada: Mascota = data.mascota ?? data;
          setMascotas((prev) => [creada, ...prev]);
        }
      }

      setMostrarFormulario(false);
      setEditandoId(null);
      setForm(FORM_VACIO);
    } catch {
      // Sin respaldo local
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (m: Mascota) => {
    const id = getMascotaId(m);
    if (!window.confirm(`¿Eliminar a ${m.name}?`)) return;

    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      const res = await fetch(`${API_URL}/mascotas/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        setMascotas((prev) => prev.filter((item) => getMascotaId(item) !== id));
      }
    } catch {
      // Sin respaldo local
    }
  };

  const cambiarEstadoSolicitud = async (id: string, estado: EstadoSolicitud) => {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    try {
      const res = await fetch(`${API_URL}/solicitudes/${id}/revision`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ estado }),
      });
      if (res.ok) {
        setSolicitudes((prev) =>
          prev.map((s) => (getSolicitudId(s) === id ? { ...s, estado } : s))
        );
      }
    } catch {
      // Sin respaldo local
    }
  };

  const obtenerNombreMascota = (mascotaId: string) => {
    const encontrada = mascotas.find((m) => getMascotaId(m) === mascotaId);
    return encontrada ? `${encontrada.name} (${encontrada.species})` : `ID: ${mascotaId}`;
  };

  const badgeStatus = (status: EstadoMascota) => {
    switch (status) {
      case 'disponible':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'en_transito':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'adoptada':
        return 'bg-stone-200 text-stone-700 border-stone-300';
    }
  };

  const badgeSolicitud = (estado: EstadoSolicitud) => {
    switch (estado) {
      case 'pendiente':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'aprobada':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rechazada':
        return 'bg-rose-100 text-rose-800 border-rose-200';
    }
  };

  return (
    <section className="min-h-screen bg-[#fffbed] py-8 px-4 sm:px-6 lg:px-8 text-stone-800">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-amber-200 pb-5">
          <div>
            <h1 className="text-3xl font-bold text-[#a85d00]">Panel de Administración</h1>
            <p className="text-sm text-stone-600 mt-1">
              Gestión de mascotas y solicitudes alineada con el modelo del backend.
            </p>
          </div>
          {pestanaActiva === 'mascotas' && (
            <button
              type="button"
              onClick={abrirCrear}
              className="bg-[#a85d00] hover:bg-amber-800 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              + Nueva Mascota
            </button>
          )}
        </div>

        {cargando && (
          <p className="text-sm text-stone-500">Sincronizando datos con el backend...</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Mascotas
            </p>
            <p className="text-2xl font-bold text-[#a85d00] mt-1">{mascotas.length}</p>
          </div>
          <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Disponibles
            </p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {mascotas.filter((m) => m.status === 'disponible').length}
            </p>
          </div>
          <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Solicitudes Pendientes
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {solicitudes.filter((s) => s.estado === 'pendiente').length}
            </p>
          </div>
        </div>

        <div className="flex gap-2 border-b border-amber-200">
          <button
            type="button"
            onClick={() => setPestanaActiva('mascotas')}
            className={`px-5 py-2.5 font-semibold text-sm rounded-t-xl transition-colors cursor-pointer ${
              pestanaActiva === 'mascotas'
                ? 'bg-[#a85d00] text-white'
                : 'bg-amber-100/70 text-stone-700 hover:bg-amber-200/70'
            }`}
          >
            Mascotas ({mascotas.length})
          </button>
          <button
            type="button"
            onClick={() => setPestanaActiva('solicitudes')}
            className={`px-5 py-2.5 font-semibold text-sm rounded-t-xl transition-colors cursor-pointer ${
              pestanaActiva === 'solicitudes'
                ? 'bg-[#a85d00] text-white'
                : 'bg-amber-100/70 text-stone-700 hover:bg-amber-200/70'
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
                className="bg-white border border-amber-300 rounded-2xl p-6 shadow-md space-y-4"
              >
                <div className="flex items-center justify-between border-b border-amber-100 pb-3">
                  <h2 className="text-lg font-bold text-[#a85d00]">
                    {editandoId ? 'Editar Mascota' : 'Nueva Mascota'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMostrarFormulario(false)}
                    className="text-sm text-stone-500 hover:text-stone-800 cursor-pointer"
                  >
                    Cerrar ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Ej: Luna"
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Especie *</label>
                    <select
                      required
                      value={form.species}
                      onChange={(e) =>
                        setForm({ ...form, species: e.target.value as EspecieMascota })
                      }
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm bg-white"
                    >
                      <option value="perro">perro</option>
                      <option value="gato">gato</option>
                      <option value="otro">otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Sexo *</label>
                    <select
                      required
                      value={form.sex}
                      onChange={(e) => setForm({ ...form, sex: e.target.value as SexoMascota })}
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm bg-white"
                    >
                      <option value="macho">macho</option>
                      <option value="hembra">hembra</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Edad *</label>
                    <input
                      type="text"
                      required
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      placeholder="Ej: 2 años"
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Tamaño *</label>
                    <select
                      required
                      value={form.size}
                      onChange={(e) => setForm({ ...form, size: e.target.value as TamanoMascota })}
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm bg-white"
                    >
                      <option value="chico">chico</option>
                      <option value="mediano">mediano</option>
                      <option value="grande">grande</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Energía *</label>
                    <select
                      required
                      value={form.energyLevel}
                      onChange={(e) =>
                        setForm({ ...form, energyLevel: e.target.value as NivelEnergia })
                      }
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm bg-white"
                    >
                      <option value="baja">baja</option>
                      <option value="media">media</option>
                      <option value="alta">alta</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Estado *</label>
                    <select
                      required
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as EstadoMascota })
                      }
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm bg-white"
                    >
                      <option value="disponible">disponible</option>
                      <option value="en_transito">en_transito</option>
                      <option value="adoptada">adoptada</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">URL Imagen *</label>
                    <input
                      type="url"
                      required
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Descripción *</label>
                    <textarea
                      rows={2}
                      required
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Historia *</label>
                    <textarea
                      rows={2}
                      required
                      value={form.story}
                      onChange={(e) => setForm({ ...form, story: e.target.value })}
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="flex flex-wrap gap-4 text-sm">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.goodWithKids}
                        onChange={(e) => setForm({ ...form, goodWithKids: e.target.checked })}
                      />
                      Apto con niños
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.vaccinated}
                        onChange={(e) => setForm({ ...form, vaccinated: e.target.checked })}
                      />
                      Vacunado
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.neutered}
                        onChange={(e) => setForm({ ...form, neutered: e.target.checked })}
                      />
                      Castrado
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.dewormed}
                        onChange={(e) => setForm({ ...form, dewormed: e.target.checked })}
                      />
                      Desparasitado
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Notas médicas</label>
                    <input
                      type="text"
                      value={form.medicalNotes}
                      onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })}
                      placeholder="Observaciones veterinarias..."
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setMostrarFormulario(false)}
                    className="px-4 py-2 rounded-xl border border-stone-300 text-sm font-medium hover:bg-stone-100 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando}
                    className="bg-[#a85d00] hover:bg-amber-800 disabled:opacity-60 text-white font-semibold text-sm px-5 py-2 rounded-xl shadow cursor-pointer"
                  >
                    {guardando
                      ? 'Guardando...'
                      : editandoId
                        ? 'Guardar Cambios'
                        : 'Crear Mascota'}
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
                className="flex-1 bg-white rounded-xl border border-amber-200 px-4 py-2 text-sm"
              />
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value as 'todos' | EstadoMascota)}
                className="bg-white rounded-xl border border-amber-200 px-4 py-2 text-sm"
              >
                <option value="todos">Todos los estados</option>
                <option value="disponible">disponible</option>
                <option value="en_transito">en_transito</option>
                <option value="adoptada">adoptada</option>
              </select>
            </div>

            <div className="bg-white border border-amber-200 rounded-2xl shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-amber-100/70 text-stone-700 border-b border-amber-200">
                    <th className="py-3 px-4 font-semibold">Mascota</th>
                    <th className="py-3 px-4 font-semibold">Especie / Sexo / Tamaño</th>
                    <th className="py-3 px-4 font-semibold">Edad / Energía</th>
                    <th className="py-3 px-4 font-semibold">Estado</th>
                    <th className="py-3 px-4 font-semibold text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {mascotasFiltradas.map((m) => (
                    <tr key={getMascotaId(m)} className="hover:bg-amber-50/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={m.images?.[0]?.url || 'https://placehold.co/80x80?text=Mascota'}
                            alt={m.name}
                            className="w-11 h-11 rounded-xl object-cover border border-amber-200"
                          />
                          <div>
                            <p className="font-semibold text-stone-900">{m.name}</p>
                            <p className="text-xs text-stone-500 line-clamp-1 max-w-xs">
                              {m.description || 'Sin descripción'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-stone-700">
                        {m.species} · {m.sex} · {m.size}
                      </td>
                      <td className="py-3 px-4 text-stone-700">
                        {m.age || '-'} · energía {m.energyLevel}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeStatus(
                            m.status
                          )}`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => abrirEditar(m)}
                          className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-medium text-xs cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEliminar(m)}
                          className="px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 font-medium text-xs cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {pestanaActiva === 'solicitudes' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <select
                value={filtroSolicitud}
                onChange={(e) => setFiltroSolicitud(e.target.value as 'todas' | EstadoSolicitud)}
                className="bg-white rounded-xl border border-amber-200 px-4 py-2 text-sm"
              >
                <option value="todas">Todas</option>
                <option value="pendiente">pendiente</option>
                <option value="aprobada">aprobada</option>
                <option value="rechazada">rechazada</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {solicitudesFiltradas.map((sol) => {
                const solId = getSolicitudId(sol);
                return (
                  <div
                    key={solId}
                    className="bg-white border border-amber-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase text-[#a85d00] bg-amber-100 px-2.5 py-0.5 rounded-md">
                          {sol.tipoSolicitud}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeSolicitud(
                            sol.estado
                          )}`}
                        >
                          {sol.estado}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-stone-900">
                        Mascota: {obtenerNombreMascota(sol.mascotaId)}
                      </h3>
                      <p className="text-xs text-stone-500">
                        Usuario: {sol.usuarioId} · Fecha: {sol.fechaCreacion}
                      </p>
                      <p className="text-sm text-stone-700 bg-amber-50/70 p-3 rounded-xl border border-amber-100">
                        “{sol.motivoAdopcion}”
                      </p>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-amber-100">
                      <button
                        type="button"
                        disabled={sol.estado === 'aprobada'}
                        onClick={() => cambiarEstadoSolicitud(solId, 'aprobada')}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-medium text-xs cursor-pointer"
                      >
                        Aprobar
                      </button>
                      <button
                        type="button"
                        disabled={sol.estado === 'rechazada'}
                        onClick={() => cambiarEstadoSolicitud(solId, 'rechazada')}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white font-medium text-xs cursor-pointer"
                      >
                        Rechazar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}