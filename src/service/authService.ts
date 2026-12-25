const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export interface ErrorValidacion {
  msg?: string;
  message?: string;
  path?: string;
}

export interface RespuestaAuth {
  ok?: boolean;
  mensaje?: string;
  message?: string;
  error?: string;
  errores?: ErrorValidacion[];
  errors?: ErrorValidacion[];
}

export interface PayloadRestablecerPassword {
  email: string;
  resetPasswordCode: string;
  password: string;
}

function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

function extraerMensajeError(data: RespuestaAuth, status: number): string {
  const errorValidacion =
    data.errores?.[0]?.msg ||
    data.errores?.[0]?.message ||
    data.errors?.[0]?.msg ||
    data.errors?.[0]?.message;

  return (
    data.mensaje ||
    data.message ||
    data.error ||
    errorValidacion ||
    `Ocurrió un error (${status}).`
  );
}

async function postAuth(
  endpoint: string,
  body: Record<string, string>,
  signal?: AbortSignal
): Promise<RespuestaAuth> {
  const res = await fetch(`${API_URL}/auth${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    signal,
    body: JSON.stringify(body),
  });

  const data: RespuestaAuth = await res.json().catch(() => ({}));

  if (!res.ok || data.ok === false) {
    throw new Error(extraerMensajeError(data, res.status));
  }

  return data;
}

export function solicitarRecuperacion(email: string, signal?: AbortSignal) {
  return postAuth(
    "/forgot-password",
    { email: normalizarEmail(email) },
    signal
  );
}

export function restablecerPassword(
  payload: PayloadRestablecerPassword,
  signal?: AbortSignal
) {
  return postAuth(
    "/reset-password",
    {
      email: normalizarEmail(payload.email),
      resetPasswordCode: payload.resetPasswordCode.trim(),
      password: payload.password,
    },
    signal
  );
}