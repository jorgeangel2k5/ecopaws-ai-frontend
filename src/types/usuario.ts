export interface Usuario {
  _id: string;
  name: string;
  surname?: string;
  phone: string;
  email: string;
  role: "usuario" | "admin";
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DatosLogin {
  email: string;
  password: string;
}

export interface DatosRegistro {
  name: string;
  surname: string;
  phone: string;
  email: string;
  password: string;
}