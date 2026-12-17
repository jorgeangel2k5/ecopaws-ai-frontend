export type EspecieMascota = 'Perro' | 'Gato' | 'Otro';
export type SexoMascota = 'Macho' | 'Hembra';
export type TamanoMascota = 'Chico' | 'Mediano' | 'Grande';
export type NivelEnergia = 'Baja' | 'Media' | 'Alta';
export type EstadoMascota = 'Disponible' | 'En_transito' | 'Adoptada';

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