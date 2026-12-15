export type EstadoSolicitud = "pendiente" | "aprobada" | "rechazada";
export type TipoSolicitud = "adopcion" | "transito";
export type TipoVivienda = "casa" | "departamento";

export interface Solicitud {
  _id: string;
  id?: string;
  mascotaId: string;
  usuarioId: string;
  tipoSolicitud: TipoSolicitud;
  estado: EstadoSolicitud;
  motivoAdopcion: string;
  tieneMascotas: boolean;
  vivienda: TipoVivienda;
  patioObalcon: boolean;
  fechaCreacion: string;
}

export interface DatosSolicitud {
  mascotaId: string;
  tipoSolicitud: TipoSolicitud;
  vivienda: TipoVivienda;
  patioObalcon: boolean;
  tieneMascotas: boolean;
  motivoAdopcion: string;
}