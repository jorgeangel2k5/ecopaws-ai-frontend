import API_URL from "./api";

interface DatosDonacion {
  monto: number;
  tipo: "unica";
  donanteNombre?: string;
  donanteEmail?: string;
}

interface RespuestaDonacion {
  ok: boolean;
  mensaje?: string;
  message?: string;
  init_point?: string;
  donacion?: unknown;
  errors?: string[];
}

export async function crearDonacion(
  datos: DatosDonacion
): Promise<RespuestaDonacion> {
  const respuesta = await fetch(`${API_URL}/donaciones`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  const resultado: RespuestaDonacion = await respuesta.json();

  if (!respuesta.ok || !resultado.ok) {
    throw new Error(
      resultado.mensaje || "No se pudo crear la donación"
    );
  }

  return resultado;
}
export async function obtenerEstadoDonacion(
  id: string,
  tokenConsulta: string
) {
  const respuesta = await fetch(
    `${API_URL}/donaciones/${id}?tokenConsulta=${encodeURIComponent(tokenConsulta)}`
  );

  const resultado = await respuesta.json();

  if (!respuesta.ok || !resultado.ok) {
    throw new Error(
      resultado.message || "No se pudo consultar el estado de la donación."
    );
  }

  return resultado.donacion;
}