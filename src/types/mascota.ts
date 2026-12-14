export type EspecieMascota = 'perro' | 'gato' | 'otro';
export type SexoMascota = 'macho' | 'hembra';
export type TamanoMascota = 'chico' | 'mediano' | 'grande';
export type NivelEnergia = 'baja' | 'media' | 'alta';
export type EstadoMascota = 'disponible' | 'en_transito' | 'adoptada';

export interface ImagenMascota {
  url: string;
  publicId?: string;
}

export interface FichaMedica {
  vaccinated: boolean;
  neutered: boolean;
  dewormed: boolean;
  notes?: string;
}

export interface Mascota {
  id?: string;
  _id?: string;
  name: string;
  species: EspecieMascota;
  sex: SexoMascota;
  age?: string;
  size: TamanoMascota;
  energyLevel: NivelEnergia;
  goodWithKids: boolean;
  status: EstadoMascota;
  description?: string;
  story?: string;
  images: ImagenMascota[];
  medicalRecord: FichaMedica;
  shelter: string;
  createdAt?: string;
  updatedAt?: string;
}