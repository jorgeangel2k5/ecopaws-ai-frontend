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

interface ImagenMascota {
  url: string;
  publicId?: string;
}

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
  images: ImagenMascota[];
  vaccinated: boolean;
  neutered: boolean;
  dewormed: boolean;
  medicalNotes: string;
  shelter: string;
}

type SolicitanteInfo = {
  _id?: string;
  name?: string;
  phone?: string;
  email?: string;
};


type SolicitudExtendida = Omit<Solicitud, 'usuarioId'> & {
  usuarioId?: SolicitanteInfo | string | null;
  motivo?: string;
  mensaje?: string;
  comentario?: string;
  razon?: string;
  motivoAdopcion?: string;
  observacionAdmin?: string;
  vivienda?: string;
  espacio?: string;
  patioObalcon?: boolean;
  tieneMascotas?: boolean;
  experiencia?: string;
  disponibilidad?: string;
  createdAt?: string;
};

type UnidadEdad = 'años' | 'meses';

const parsearEdad = (age: string): { numero: string; unidad: UnidadEdad } => {
  const limpio = (age ?? '').trim().toLowerCase();
  const matchNumero = limpio.match(/\d+/);
  const numero = matchNumero ? matchNumero[0].slice(0, 2) : '';
  const unidad: UnidadEdad = limpio.includes('mes') ? 'meses' : 'años';
  return { numero, unidad };
};

const formatearEdad = (numero: string, unidad: UnidadEdad): string => {
  const soloDigitos = numero.replace(/\D/g, '');
  if (!soloDigitos) return '';
  const n = Number(soloDigitos);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (unidad === 'meses') {
    const limitado = Math.min(n, 11);
    return `${limitado} ${limitado === 1 ? 'Mes' : 'Meses'}`;
  }
  const limitado = Math.min(n, 20);
  return `${limitado} ${limitado === 1 ? 'Año' : 'Años'}`;
};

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
  images: [],
  vaccinated: false,
  neutered: false,
  dewormed: false,
  medicalNotes: '',
  shelter: '',
};

const obtenerMotivoSolicitud = (s: SolicitudExtendida) =>
  (
    s.motivo ||
    s.motivoAdopcion ||
    s.mensaje ||
    s.comentario ||
    s.razon ||
    s.observacionAdmin ||
    ''
  ).trim();

const obtenerDatosSolicitante = (usuarioId: unknown) => {
  if (usuarioId && typeof usuarioId === 'object') {
    const u = usuarioId as Record<string, unknown>;
    return {
      nombre: [u.name, u.surname]
        .filter((p): p is string => typeof p === 'string' && p.trim() !== '')
        .map((p) => p.trim())
        .join(' '),
      telefono: typeof u.phone === 'string' ? u.phone.trim() : '',
      email: typeof u.email === 'string' ? u.email.trim() : '',
    };
  }
  return { nombre: '', telefono: '', email: '' };
};

export default function Administracion() {
  const { token, usuario } = useAuth();
  const [pestanaActiva, setPestanaActiva] = useState<'mascotas' | 'solicitudes'>('mascotas');
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [generandoHistoria, setGenerandoHistoria] = useState(false);
  const [unidadEdad, setUnidadEdad] = useState<UnidadEdad>('años');
  const [mensajeIA, setMensajeIA] = useState<string | null>(null);
  const [archivosImagen, setArchivosImagen] = useState<File[]>([]);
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
  const [errorEliminarMascota, setErrorEliminarMascota] = useState<string | null>(null);
  const [solicitudSeleccionada, setSolicitudSeleccionada] =
    useState<SolicitudExtendida | null>(null);
  const [solicitudAEliminar, setSolicitudAEliminar] =
    useState<SolicitudExtendida | null>(null);
  const [eliminandoSolicitud, setEliminandoSolicitud] = useState(false);
  const [errorEliminarSolicitud, setErrorEliminarSolicitud] = useState<string | null>(null);

  const getMascotaId = (m: Mascota) => m._id ?? m.id ?? '';
  const getSolicitudId = (s: Solicitud | SolicitudExtendida) => s._id ?? s.id ?? '';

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
    setArchivosImagen([]);
  };

  const abrirCrear = () => {
    setEditandoId(null);
    setUnidadEdad('años');
    setForm(FORM_VACIO);
    limpiarMensajesFormulario();
    setMostrarFormulario(true);
  };

  const abrirEditar = (m: Mascota) => {
    setEditandoId(getMascotaId(m));
    setUnidadEdad(parsearEdad(m.age ?? '').unidad);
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
      images: Array.isArray(m.images)
        ? m.images.filter((img): img is ImagenMascota => Boolean(img?.url))
        : [],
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
    const seleccionados = Array.from(e.target.files ?? []);
    setArchivosImagen(seleccionados);
    setMensajeImagen(null);
  };

  const handleSubirACloudinary = async () => {
    if (archivosImagen.length === 0) {
      setMensajeImagen('Seleccioná al menos una imagen antes de subir.');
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
      archivosImagen.forEach((archivo) => {
        formData.append('imagenes', archivo);
      });
      const res = await fetch(SUBIR_IMG_BASE_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) {
        setMensajeImagen(data.message || 'Error al subir las imágenes al servidor.');
        return;
      }
      const imagenesSubidas: ImagenMascota[] = Array.isArray(data.images)
        ? data.images
            .filter((img: { url?: unknown }) => typeof img?.url === 'string' && img.url.trim())
            .map((img: { url: string; publicId?: string }) => ({
              url: img.url.trim(),
              ...(typeof img.publicId === 'string' && img.publicId.trim()
                ? { publicId: img.publicId.trim() }
                : {}),
            }))
        : data.url
          ? [
              {
                url: String(data.url).trim(),
                ...(typeof data.publicId === 'string' && data.publicId.trim()
                  ? { publicId: data.publicId.trim() }
                  : {}),
              },
            ]
          : [];
      if (imagenesSubidas.length === 0) {
        setMensajeImagen('El servidor no devolvió URLs de imágenes válidas.');
        return;
      }
      const imagenesActualizadas = [...form.images, ...imagenesSubidas];
      setForm((prev) => ({
        ...prev,
        images: imagenesActualizadas,
      }));
      if (editandoId) {
        setMascotas((prev) =>
          prev.map((m) =>
            getMascotaId(m) === editandoId ? { ...m, images: imagenesActualizadas } : m
          )
        );
      }
      setArchivosImagen([]);
      setMensajeImagen(
        imagenesSubidas.length === 1
          ? 'Imagen subida a Cloudinary y agregada a la mascota.'
          : `${imagenesSubidas.length} imágenes subidas a Cloudinary y agregadas a la mascota.`
      );
    } catch {
      setMensajeImagen('No se pudo conectar con el servicio de subida.');
    } finally {
      setSubiendoImagen(false);
    }
  };

  const quitarImagen = (indice: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== indice),
    }));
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
 const todosCompletos = Boolean(
  form.name.trim() &&
  form.species &&
  form.sex &&
  form.age &&
  form.size &&
  form.energyLevel &&
  form.status &&
  form.images.length > 0 &&
  form.medicalNotes.trim() !== ''
);

  const handleGuardar = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !form.name.trim() ||
      !form.age.trim() ||
      form.images.length === 0 ||
      !form.description.trim() ||
      !form.story.trim()
    ) {
      alert('Completá todos los campos obligatorios (incluida al menos una imagen).');
      return;
    }
    if (!token) {
      alert('Necesitás iniciar sesión como administrador para guardar.');
      return;
    }
    const imagenesPayload = form.images.map((img) =>
      img.publicId
        ? { url: img.url.trim(), publicId: img.publicId }
        : { url: img.url.trim() }
    );
    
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
      images: imagenesPayload,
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
            ? data.errores
                .map((item: { msg?: string; message?: string }) => item.msg ?? item.message)
                .filter(Boolean)
                .join('\n')
            : Array.isArray(data.errors) && data.errors.length > 0
              ? data.errors
                  .map((item: { msg?: string; message?: string }) => item.msg ?? item.message)
                  .filter(Boolean)
                  .join('\n')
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
        images:
          Array.isArray(rawMascota?.images) && rawMascota.images.length > 0
            ? rawMascota.images
            : imagenesPayload,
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
    if (!token && !usuario) return;
    setErrorEliminarMascota(null);
    setMascotaAEliminar(m);
  };

  const cancelarEliminar = () => {
    if (eliminandoMascota) return;
    setErrorEliminarMascota(null);
    setMascotaAEliminar(null);
  };

  const confirmarEliminar = async () => {
    if (!mascotaAEliminar) return;
    const id = getMascotaId(mascotaAEliminar);
    setEliminandoMascota(true);
    setErrorEliminarMascota(null);
    try {
      const res = await fetch(`${API_URL}/mascotas/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setMascotas((prev) => prev.filter((item) => getMascotaId(item) !== id));
        setMascotaAEliminar(null);
      } else {
        setErrorEliminarMascota(
          data.message ||
            'No se puede eliminar una mascota que tiene solicitudes asociadas.'
        );
      }
    } catch {
      setErrorEliminarMascota('Error de conexión al intentar eliminar la mascota.');
    } finally {
      setEliminandoMascota(false);
    }
  };

  const solicitarEliminarSolicitud = (s: SolicitudExtendida) => {
    if (!token && !usuario) return;
    setErrorEliminarSolicitud(null);
    setSolicitudAEliminar(s);
  };

  const cancelarEliminarSolicitud = () => {
    if (eliminandoSolicitud) return;
    setErrorEliminarSolicitud(null);
    setSolicitudAEliminar(null);
  };

  const confirmarEliminarSolicitud = async () => {
    if (!solicitudAEliminar) return;
    const id = getSolicitudId(solicitudAEliminar);
    setEliminandoSolicitud(true);
    setErrorEliminarSolicitud(null);
    try {
      const res = await fetch(`${API_URL}/solicitudes/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSolicitudes((prev) => prev.filter((item) => getSolicitudId(item) !== id));
        if (solicitudSeleccionada && getSolicitudId(solicitudSeleccionada) === id) {
          setSolicitudSeleccionada(null);
        }
        setSolicitudAEliminar(null);
      } else {
        setErrorEliminarSolicitud(data.message || 'No se pudo eliminar la solicitud.');
      }
    } catch {
      setErrorEliminarSolicitud('Error de conexión al intentar eliminar la solicitud.');
    } finally {
      setEliminandoSolicitud(false);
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
        solicitudSeleccionada &&
        getSolicitudId(solicitudSeleccionada) === id
      ) {
        setSolicitudSeleccionada((prev) => (prev ? { ...prev, estado } : null));
      }
      if (solicitudActual?.mascotaId) {
        const mascotaId =
          typeof solicitudActual.mascotaId === 'string'
            ? solicitudActual.mascotaId
            : (solicitudActual.mascotaId as { _id?: string })._id ?? '';
        if (mascotaId) {
          if (estado === 'aprobada') {
            const nuevoStatus = (
              solicitudActual.tipoSolicitud === 'transito'
                ? 'en_transito'
                : 'adoptada'
            ) as EstadoMascota;
            setMascotas((prev) =>
              prev.map((m) =>
                getMascotaId(m) === mascotaId ? { ...m, status: nuevoStatus } : m
              )
            );
          } else if (
            estado === 'rechazada' &&
            solicitudActual.estado === 'aprobada'
          ) {
            setMascotas((prev) =>
              prev.map((m) =>
                getMascotaId(m) === mascotaId
                  ? { ...m, status: 'disponible' as EstadoMascota }
                  : m
              )
            );
          }
        }
      }
    } catch {
      // Error de red
    }
  };

  const obtenerNombreMascota = (mascotaId: unknown) => {
    if (mascotaId && typeof mascotaId === 'object') {
      const mObj = mascotaId as { _id?: string; name?: string; species?: string };
      if (mObj.name) {
        return mObj.species
          ? `${capitalizarPalabras(mObj.name)} (${capitalizarPalabras(mObj.species)})`
          : capitalizarPalabras(mObj.name);
      }
    }
    const idStr = String(mascotaId ?? '');
    const encontrada = mascotas.find((m) => getMascotaId(m) === idStr);
    return encontrada
      ? `${capitalizarPalabras(encontrada.name)} (${capitalizarPalabras(encontrada.species)})`
      : `ID: ${idStr}`;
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
                      maxLength={50}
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
                    {(() => {
                      const { numero } = parsearEdad(form.age);
                      return (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            maxLength={2}
                            value={numero}
                            onChange={(e) => {
                              const soloDigitos = e.target.value.replace(/\D/g, '').slice(0, 2);
                              setForm({
                                ...form,
                                age: soloDigitos ? formatearEdad(soloDigitos, unidadEdad) : '',
                              });
                            }}
                            placeholder={unidadEdad === 'meses' ? '1-11' : '1-20'}
                            aria-label="Cantidad de edad"
                            className="w-20 shrink-0 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                          />
                          <select
                            value={unidadEdad}
                            onChange={(e) => {
                              const nuevaUnidad = e.target.value as UnidadEdad;
                              setUnidadEdad(nuevaUnidad);
                              setForm({
                                ...form,
                                age: numero ? formatearEdad(numero, nuevaUnidad) : '',
                              });
                            }}
                            aria-label="Unidad de edad"
                            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                          >
                            <option value="años">Años</option>
                            <option value="meses">Meses</option>
                          </select>
                        </div>
                      );
                    })()}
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
                      Imágenes *
                    </label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        onChange={handleSeleccionarArchivo}
                        className="w-full text-xs text-zinc-400 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:bg-amber-500/15 file:text-amber-400 file:font-semibold hover:file:bg-amber-500/25 cursor-pointer"
                      />
                      <button
                        type="button"
                        disabled={archivosImagen.length === 0 || subiendoImagen || guardando}
                        onClick={handleSubirACloudinary}
                        className="w-full px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-50 text-amber-400 font-semibold text-xs border border-amber-500/30 transition-colors cursor-pointer"
                      >
                        {subiendoImagen
                          ? 'Subiendo...'
                          : `Adjuntar a Cloudinary${
                              archivosImagen.length > 0 ? ` (${archivosImagen.length})` : ''
                            }`}
                      </button>
                    </div>
                  </div>
                </div>
                {(form.images.length > 0 || archivosImagen.length > 0 || mensajeImagen) && (
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-3">
                    {form.images.length > 0 && (
                      <div className="flex flex-wrap gap-3">
                        {form.images.map((img, idx) => (
                          <div key={img.publicId ?? `${img.url}-${idx}`} className="relative">
                            <img
                              src={img.url}
                              alt={`Imagen ${idx + 1} de mascota`}
                              className="w-16 h-16 rounded-xl object-cover border border-zinc-700"
                            />
                            <button
                              type="button"
                              onClick={() => quitarImagen(idx)}
                              aria-label={`Quitar imagen ${idx + 1}`}
                              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 border border-zinc-700 text-[10px] font-bold text-zinc-200 hover:bg-rose-500 hover:text-white cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="text-xs space-y-1">
                      <p className="font-medium text-zinc-200">
                        {archivosImagen.length > 0
                          ? `Archivos seleccionados: ${archivosImagen
                              .map((f) => f.name)
                              .join(', ')}`
                          : `${form.images.length} ${
                              form.images.length === 1
                                ? 'imagen vinculada'
                                : 'imágenes vinculadas'
                            }`}
                      </p>
                      {mensajeImagen && (
                        <p className="font-medium text-amber-400">{mensajeImagen}</p>
                      )}
                    </div>
                  </div>
                )}
             <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Notas médicas *
                    </label>
                    <input
                      type="text"
                      maxLength={300}
                      value={form.medicalNotes}
                      onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })}
                      placeholder="Ej: Control al día, sin alergias"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  
                </div>
                <div className="flex flex-wrap gap-6 pt-1 text-sm text-zinc-300">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.goodWithKids}
                      onChange={(e) => setForm({ ...form, goodWithKids: e.target.checked })}
                      className="accent-amber-500"
                    />
                    Apto con niños
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.vaccinated}
                      onChange={(e) => setForm({ ...form, vaccinated: e.target.checked })}
                      className="accent-amber-500"
                    />
                    Vacunado
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.neutered}
                      onChange={(e) => setForm({ ...form, neutered: e.target.checked })}
                      className="accent-amber-500"
                    />
                    Castrado
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.dewormed}
                      onChange={(e) => setForm({ ...form, dewormed: e.target.checked })}
                      className="accent-amber-500"
                    />
                    Desparasitado
                  </label>
                </div>
                {mensajeIA && (
                  <p className="text-xs font-medium text-amber-400">{mensajeIA}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Descripción *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Resumen breve de la mascota..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Historia *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={form.story}
                      onChange={(e) => setForm({ ...form, story: e.target.value })}
                      placeholder="Historia de rescate y personalidad..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-2">
              
              
                  <button
                    type="button"
                    disabled={!todosCompletos || generandoHistoria || guardando}

                    onClick={handleGenerarHistoriaIA}
                    className="px-4 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-50 text-amber-400 font-semibold text-xs border border-amber-500/30 transition-colors cursor-pointer"
                  >
                    {generandoHistoria ? 'Generando...' : 'Generar historia con IA'}
                  </button>
                
                  <button
                    type="button"
                    onClick={() => setMostrarFormulario(false)}
                    className="px-4 py-2 rounded-xl border border-zinc-700 text-zinc-300 text-sm font-semibold hover:bg-zinc-800 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando || subiendoImagen}
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 text-sm font-bold cursor-pointer"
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
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value as 'todos' | EstadoMascota)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="todos">Todos los estados</option>
                <option value="disponible">Disponible</option>
                <option value="en_transito">En tránsito</option>
                <option value="adoptada">Adoptada</option>
              </select>
            </div>
            <div className="overflow-x-auto bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400 bg-zinc-950/60">
                  <tr>
                    <th className="px-4 py-3">Mascota</th>
                    <th className="px-4 py-3">Especie</th>
                    <th className="px-4 py-3">Edad</th>
                    <th className="px-4 py-3">Fotos</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {mascotasFiltradas.map((m) => {
                    const id = getMascotaId(m);
                    const totalFotos = Array.isArray(m.images) ? m.images.length : 0;
                  
                    return (
                      <tr key={id} className="hover:bg-zinc-800/40">
                        <td className="px-4 py-3 font-semibold text-white">{m.name}</td>
                        <td className="px-4 py-3 text-zinc-300 capitalize">{m.species}</td>
                        <td className="px-4 py-3 text-zinc-300">{m.age}</td>
                        <td className="px-4 py-3 text-zinc-400">{totalFotos}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStatus(
                              m.status
                            )}`}
                          >
                            {String(m.status).toLowerCase() === 'en_transito'
                              ? 'En tránsito'
                              : m.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => abrirEditar(m)}
                              className="px-3 py-1 rounded-lg border border-zinc-700 text-xs font-semibold text-zinc-200 hover:border-amber-500 hover:text-amber-400 cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => solicitarEliminar(m)}
                              className="px-3 py-1 rounded-lg border border-rose-500/40 text-xs font-semibold text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {mascotasFiltradas.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                        No hay mascotas para mostrar.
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
            <div className="flex justify-end">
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
            <div className="overflow-x-auto bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400 bg-zinc-950/60">
                  <tr>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">Mascota</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Revisión</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {solicitudesFiltradas.map((rawSolicitud) => {
                    const s = rawSolicitud as SolicitudExtendida;
                    const id = getSolicitudId(s);
                    return (
                      <tr key={id} className="hover:bg-zinc-800/40">
                        <td className="px-4 py-3 font-medium text-white capitalize">
                          {s.tipoSolicitud}
                        </td>
                        <td className="px-4 py-3 text-zinc-300">
                          {s.mascotaId ? obtenerNombreMascota(s.mascotaId) : 'General'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeSolicitud(
                              s.estado
                            )}`}
                          >
                            {s.estado}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSolicitudSeleccionada(s)}
                              className="px-3 py-1 rounded-lg border border-zinc-700 bg-zinc-800 text-xs font-semibold text-zinc-200 hover:border-amber-500 hover:text-amber-400 cursor-pointer"
                            >
                              Ver
                            </button>
                            <button
                              type="button"
                              disabled={s.estado === 'aprobada'}
                              onClick={() => cambiarEstadoSolicitud(id, 'aprobada')}
                              className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                            >
                              Aprobar
                            </button>
                            <button
                              type="button"
                              disabled={s.estado === 'rechazada'}
                              onClick={() => cambiarEstadoSolicitud(id, 'rechazada')}
                              className="px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-xs font-semibold text-rose-400 hover:bg-rose-500/25 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                            >
                              Rechazar
                            </button>
                            <button
                              type="button"
                              onClick={() => solicitarEliminarSolicitud(s)}
                              className="px-3 py-1 rounded-lg border border-zinc-700 text-xs font-semibold text-zinc-300 hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {solicitudesFiltradas.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                        No hay solicitudes para mostrar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {solicitudSeleccionada && (() => {
        const s = solicitudSeleccionada;
        const motivo = obtenerMotivoSolicitud(s);
        const solicitante = obtenerDatosSolicitante(s.usuarioId);
        const tieneSolicitante = Boolean(
          solicitante.nombre || solicitante.telefono || solicitante.email
        );
        const tieneContexto =
          Boolean(s.vivienda || s.espacio) ||
          typeof s.patioObalcon === 'boolean' ||
          typeof s.tieneMascotas === 'boolean' ||
          Boolean(s.disponibilidad) ||
          Boolean(s.experiencia);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs"
            onClick={() => setSolicitudSeleccionada(null)}
          >
            <div
              className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-900 p-6 text-white shadow-2xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-amber-500">
                    Solicitud de {capitalizarPalabras(s.tipoSolicitud || 'adopción')}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Mascota:{' '}
                    <span className="font-semibold text-zinc-200">
                      {s.mascotaId ? obtenerNombreMascota(s.mascotaId) : 'No especificada'}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSolicitudSeleccionada(null)}
                  aria-label="Cerrar modal"
                  className="rounded-full p-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>
              {tieneSolicitante && (
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1.5 text-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Solicitante
                  </p>
                  {solicitante.nombre && (
                    <p className="text-xs text-zinc-200">Nombre: {solicitante.nombre}</p>
                  )}
                  {solicitante.telefono && (
                    <p className="text-xs text-zinc-200">Teléfono: {solicitante.telefono}</p>
                  )}
                  {solicitante.email && (
                    <p className="text-xs text-zinc-200">Email: {solicitante.email}</p>
                  )}
                </div>
              )}
              {tieneContexto && (
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1.5 text-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Datos completados
                  </p>
                  {(s.vivienda || s.espacio) && (
                    <p className="text-xs text-zinc-200">
                      Vivienda: {s.vivienda || s.espacio}
                    </p>
                  )}
                  {typeof s.patioObalcon === 'boolean' && (
                    <p className="text-xs text-zinc-200">
                      Patio o balcón: {s.patioObalcon ? 'Sí' : 'No'}
                    </p>
                  )}
                  {typeof s.tieneMascotas === 'boolean' && (
                    <p className="text-xs text-zinc-200">
                      Otras mascotas: {s.tieneMascotas ? 'Sí' : 'No'}
                    </p>
                  )}
                  {s.disponibilidad && (
                    <p className="text-xs text-zinc-200">
                      Disponibilidad: {s.disponibilidad}
                    </p>
                  )}
                  {s.experiencia && (
                    <p className="text-xs text-zinc-200">
                      Experiencia: {s.experiencia}
                    </p>
                  )}
                </div>
              )}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Motivo de la solicitud
                </p>
                <p className="text-sm leading-relaxed text-zinc-200 whitespace-pre-line wrap-break-word">
                  {motivo || 'Sin motivo cargado.'}
                </p>
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setSolicitudSeleccionada(null)}
                  className="rounded-xl border border-zinc-700 bg-zinc-800 px-5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {mascotaAEliminar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
          onClick={cancelarEliminar}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white">Eliminar mascota</h3>
            <p className="text-sm text-zinc-300">
              ¿Seguro que querés eliminar a{' '}
              <span className="font-semibold text-amber-400">{mascotaAEliminar.name}</span>?
              Esta acción no se puede deshacer.
            </p>

            {errorEliminarMascota && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-300 space-y-1">
                <p className="font-semibold text-rose-200">{errorEliminarMascota}</p>
                {errorEliminarMascota.toLowerCase().includes('solicitud') && (
                  <p className="text-rose-300/80">
                    Primero eliminá sus solicitudes desde la pestaña «Solicitudes» para poder borrarla.
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={eliminandoMascota}
                onClick={cancelarEliminar}
                className="px-4 py-2 rounded-xl border border-zinc-700 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                {errorEliminarMascota ? 'Cerrar' : 'Cancelar'}
              </button>
              {errorEliminarMascota?.toLowerCase().includes('solicitud') ? (
                <button
                  type="button"
                  onClick={() => {
                    cancelarEliminar();
                    setPestanaActiva('solicitudes');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-sm font-bold text-zinc-950 cursor-pointer"
                >
                  Ir a Solicitudes
                </button>
              ) : (
                <button
                  type="button"
                  disabled={eliminandoMascota}
                  onClick={confirmarEliminar}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-sm font-bold text-white cursor-pointer"
                >
                  {eliminandoMascota ? 'Eliminando...' : 'Eliminar'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {solicitudAEliminar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
          onClick={cancelarEliminarSolicitud}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white">Eliminar solicitud</h3>
            <p className="text-sm text-zinc-300">
              ¿Seguro que querés eliminar la solicitud de{' '}
              <span className="font-semibold text-amber-400 capitalize">
                {solicitudAEliminar.tipoSolicitud}
              </span>{' '}
              para{' '}
              <span className="font-semibold text-amber-400">
                {solicitudAEliminar.mascotaId
                  ? obtenerNombreMascota(solicitudAEliminar.mascotaId)
                  : 'esta mascota'}
              </span>
              ? Esta acción no se puede deshacer.
            </p>

            {errorEliminarSolicitud && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
                {errorEliminarSolicitud}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={eliminandoSolicitud}
                onClick={cancelarEliminarSolicitud}
                className="px-4 py-2 rounded-xl border border-zinc-700 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminandoSolicitud}
                onClick={confirmarEliminarSolicitud}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-sm font-bold text-white cursor-pointer"
              >
                {eliminandoSolicitud ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}