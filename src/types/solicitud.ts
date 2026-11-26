export type EstadoSolicitud = 'pendiente' | 'aprobada' | 'rechazada';
export type TipoSolicitud = 'adopcion' | 'transito';

export interface Solicitud {
  id: string;
  mascotaId: string;
  usuarioId: string;
  tipoSolicitud: TipoSolicitud;
  estado: EstadoSolicitud;
  motivoAdopcion: string;
  tieneMascotas: boolean;
  vivienda: 'casa' | 'departamento';
  patioObalcon: boolean;
  fechaCreacion: string;
}