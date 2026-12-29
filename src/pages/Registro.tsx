import { useState, type SubmitEvent, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router";
import logoEcoPaws from "../assets/imagenes/logo-ecopaws.jpg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const STORAGE_KEY_VERIFICACION = "registro_pendiente_email";

interface DatosFormulario {
  name: string;
  surname: string;
  phone: string;
  email: string;
  password: string;
  confirmarPassword: string;
}

const FORMULARIO_INICIAL: DatosFormulario = {
  name: "",
  surname: "",
  phone: "",
  email: "",
  password: "",
  confirmarPassword: "",
};

export default function Registro() {
  const navigate = useNavigate();

  const [formulario, setFormulario] =
    useState<DatosFormulario>(FORMULARIO_INICIAL);

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");

  const [errores, setErrores] = useState<
    Partial<Record<keyof DatosFormulario, string>>
  >({});

  const emailGuardado =
    typeof window !== "undefined"
      ? localStorage.getItem(STORAGE_KEY_VERIFICACION) || ""
      : "";

  const [mostrarVerificacion, setMostrarVerificacion] = useState(
    Boolean(emailGuardado),
  );
  const [emailPendiente, setEmailPendiente] = useState(emailGuardado);
  const [codigo, setCodigo] = useState("");
  const [verificando, setVerificando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const validarFormulario = () => {
    const nuevosErrores: Partial<Record<keyof DatosFormulario, string>> = {};

    const nombre = formulario.name.trim();

    if (nombre.length < 2) {
      nuevosErrores.name = "El nombre debe tener al menos 2 caracteres.";
    }
    const apellido = formulario.surname.trim();

    if (apellido.length < 2) {
      nuevosErrores.surname = "El apellido debe tener al menos 2 caracteres.";
    }

    const telefono = formulario.phone.trim();

    if (telefono.length < 10) {
      nuevosErrores.phone = "El teléfono debe tener al menos 10 dígitos.";
    }

    const email = formulario.email.trim();

    const expresionEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      nuevosErrores.email = "El correo electrónico es obligatorio.";
    } else if (email.length > 100) {
      nuevosErrores.email = "El correo no puede superar los 100 caracteres.";
    } else if (!expresionEmail.test(email)) {
      nuevosErrores.email = "Ingresá un correo electrónico válido.";
    }

    // Validación de la contraseña
    const password = formulario.password;

    if (password.length < 8) {
      nuevosErrores.password =
        "La contraseña debe tener al menos 8 caracteres.";
    } else if (password.length > 64) {
      nuevosErrores.password =
        "La contraseña no puede superar los 64 caracteres.";
    } else if (!/[A-Z]/.test(password)) {
      nuevosErrores.password =
        "La contraseña debe contener al menos una mayúscula.";
    } else if (!/[a-z]/.test(password)) {
      nuevosErrores.password =
        "La contraseña debe contener al menos una minúscula.";
    } else if (!/[0-9]/.test(password)) {
      nuevosErrores.password =
        "La contraseña debe contener al menos un número.";
    }

    if (!formulario.confirmarPassword) {
      nuevosErrores.confirmarPassword = "Debés confirmar tu contraseña.";
    } else if (formulario.password !== formulario.confirmarPassword) {
      nuevosErrores.confirmarPassword = "Las contraseñas no coinciden.";
    }

    return nuevosErrores;
  };

  const manejarCambio = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    let nuevoValor = value;

    if (name === "name" || name === "surname") {
      nuevoValor = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s'-]/g, "");
      nuevoValor = nuevoValor.slice(0, 40);
    }

    if (name === "phone") {
      nuevoValor = value.replace(/\D/g, "");
      nuevoValor = nuevoValor.slice(0, 15);
    }

    setFormulario((prev) => ({
      ...prev,
      [name]: nuevoValor,
    }));

    setErrores((erroresActuales) => ({
      ...erroresActuales,
      [name]: "",
    }));
    if (name === "password" || name === "confirmarPassword") {
      setErrores((erroresActuales) => ({
        ...erroresActuales,
        confirmarPassword:
          name === "confirmarPassword" && !nuevoValor
            ? "Debés confirmar tu contraseña."
            : (name === "password" ? nuevoValor : formulario.password) !==
                (name === "confirmarPassword"
                  ? nuevoValor
                  : formulario.confirmarPassword)
              ? "Las contraseñas no coinciden."
              : "",
      }));
    }

    setError("");
    setMensajeExito("");
  };

  const manejarSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMensajeExito("");

    const nuevosErrores = validarFormulario();

    setErrores(nuevosErrores);

    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    setCargando(true);

    try {
      const respuesta = await fetch(`${API_URL}/auth/registro`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formulario.name.trim(),
          surname: formulario.surname.trim(),
          phone: formulario.phone.trim(),
          email: formulario.email.trim().toLowerCase(),
          password: formulario.password,
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok || !data.ok) {
        const primerErrorValidacion = data.errors
          ? (Object.values(data.errors)[0] as { msg?: string })?.msg
          : "";
        const mensaje =
          primerErrorValidacion ||
          data.mensaje ||
          data.message ||
          data.error ||
          "No se pudo completar el registro.";

        setError(mensaje);
        return;
      }

      const emailRegistrado = formulario.email.trim().toLowerCase();
      localStorage.setItem(STORAGE_KEY_VERIFICACION, emailRegistrado);
      setEmailPendiente(emailRegistrado);
      setMostrarVerificacion(true);
      setMensajeExito(
        data.mensaje ||
          data.message ||
          "¡Registro exitoso! Revisá tu correo e ingresá el código de 6 dígitos.",
      );
    } catch {
      setError("No se pudo conectar con el servidor. Intentá nuevamente.");
    } finally {
      setCargando(false);
    }
  };

  const manejarVerificacion = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMensajeExito("");

    const emailAVerificar = emailPendiente.trim().toLowerCase();

    if (!emailAVerificar || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAVerificar)) {
      setError("Ingresá un correo electrónico válido.");
      return;
    }

    if (!/^\d{6}$/.test(codigo)) {
      setError("Ingresá un código válido de 6 dígitos.");
      return;
    }

    setVerificando(true);

    try {
      const respuesta = await fetch(`${API_URL}/auth/verificar-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: emailAVerificar,
          verificationCode: codigo,
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok || !data.ok) {
        setError(
          data.mensaje ||
            data.message ||
            data.error ||
            "No se pudo verificar el correo.",
        );
        return;
      }

      const correoVerificado = emailAVerificar;

      localStorage.removeItem(STORAGE_KEY_VERIFICACION);
      setEmailPendiente("");
      setFormulario(FORMULARIO_INICIAL);
      setMostrarPassword(false);
      setCodigo("");
      setMostrarVerificacion(false);
      setError("");
      setMensajeExito("");

      navigate("/iniciar-sesion", {
        replace: true,
        state: { correoVerificado },
      });
    } catch {
      setError("No se pudo conectar con el servidor. Intentá nuevamente.");
    } finally {
      setVerificando(false);
    }
  };

  const manejarReenvioCodigo = async () => {
    setError("");
    setMensajeExito("");

    const emailAReenviar = emailPendiente.trim().toLowerCase();
    if (!emailAReenviar || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAReenviar)) {
      setError("Ingresá un correo electrónico válido para reenviar el código.");
      return;
    }

    setReenviando(true);

    try {
      const respuesta = await fetch(`${API_URL}/auth/reenviar-codigo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: emailAReenviar,
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok || !data.ok) {
        setError(
          data.mensaje ||
            data.message ||
            data.error ||
            "No se pudo reenviar el código.",
        );
        return;
      }

      setMensajeExito(
        data.mensaje ||
          data.message ||
          "Te enviamos un nuevo código a tu correo.",
      );
    } catch {
      setError("No se pudo conectar con el servidor. Intentá nuevamente.");
    } finally {
      setReenviando(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <img
            src={logoEcoPaws}
            alt="EcoPaws IA Logo"
            className="w-16 h-16 object-cover rounded-full ring-2 ring-amber-500/60 mb-4"
          />

          <h1 className="text-2xl font-bold tracking-tight">
            Creá tu cuenta en{" "}
            <span className="text-amber-500">
              EcoPaws <span className="text-white">IA</span>
            </span>
          </h1>

          <p className="text-sm text-zinc-400 mt-2">
            Unite a nuestra comunidad y ayudá a los animales.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {mensajeExito && (
          <div className="mb-5 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            {mensajeExito}
          </div>
        )}

        {!mostrarVerificacion ? (
          <form onSubmit={manejarSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Nombre
              </label>

              <input
                id="name"
                name="name"
                type="text"
                maxLength={40}
                autoComplete="given-name"
                value={formulario.name}
                onChange={manejarCambio}
                placeholder="Ingresá tu nombre"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
              {errores.name && (
                <p className="text-center text-red-400 text-sm mt-1">
                  {errores.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="surname"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Apellido
              </label>

              <input
                id="surname"
                name="surname"
                type="text"
                autoComplete="family-name"
                maxLength={40}
                value={formulario.surname}
                onChange={manejarCambio}
                placeholder="Ingresá tu apellido"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
              {errores.surname && (
                <p className="text-center text-red-400 text-sm mt-1">
                  {errores.surname}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Teléfono
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                pattern="[0-9]{10,15}"
                maxLength={15}
                value={formulario.phone}
                onChange={manejarCambio}
                placeholder="Ej: 3815551234"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
              {errores.phone && (
                <p className="text-center text-red-400 text-sm mt-1">
                  {errores.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Correo electrónico
              </label>

              <input
                id="email"
                name="email"
                type="email"
                maxLength={100}
                autoComplete="email"
                value={formulario.email}
                onChange={manejarCambio}
                placeholder="ejemplo@correo.com"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
              {errores.email && (
                <p className="text-center text-red-400 text-sm mt-1">
                  {errores.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Contraseña
              </label>

              <input
                id="password"
                name="password"
                type={mostrarPassword ? "text" : "password"}
                minLength={8}
                maxLength={64}
                autoComplete="new-password"
                value={formulario.password}
                onChange={manejarCambio}
                placeholder="Mínimo 8 caracteres"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
              {errores.password && (
                <p className="text-center text-red-400 text-sm mt-1">
                  {errores.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmarPassword"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Confirmar contraseña
              </label>

              <input
                id="confirmarPassword"
                name="confirmarPassword"
                type={mostrarPassword ? "text" : "password"}
                maxLength={64}
                autoComplete="new-password"
                value={formulario.confirmarPassword}
                onChange={manejarCambio}
                placeholder="Repetí tu contraseña"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
              {errores.confirmarPassword && (
                <p className="text-center text-red-400 text-sm mt-1 t">
                  {errores.confirmarPassword}
                </p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-zinc-400">
              <input
                type="checkbox"
                checked={mostrarPassword}
                onChange={(e) => setMostrarPassword(e.target.checked)}
                className="accent-amber-500"
              />
              Mostrar contraseñas
            </label>

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 text-zinc-950 font-bold text-sm px-5 py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {cargando ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>
        ) : (
          <form onSubmit={manejarVerificacion} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="emailPendiente"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Correo electrónico
              </label>

              <input
                id="emailPendiente"
                type="email"
                maxLength={100}
                value={emailPendiente}
                onChange={(e) => {
                  const valor = e.target.value;
                  setEmailPendiente(valor);
                  if (valor.trim()) {
                    localStorage.setItem(STORAGE_KEY_VERIFICACION, valor.trim().toLowerCase());
                  } else {
                    localStorage.removeItem(STORAGE_KEY_VERIFICACION);
                  }
                  setError("");
                }}
                placeholder="tu@correo.com"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="codigo"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Código de verificación
              </label>

              <input
                id="codigo"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={codigo}
                onChange={(e) => {
                  setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                placeholder="Ingresá los 6 dígitos"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 text-center text-lg tracking-[0.4em] text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={verificando}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 text-zinc-950 font-bold text-sm px-5 py-3 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {verificando ? "Verificando..." : "Verificar correo"}
            </button>

            <button
              type="button"
              onClick={manejarReenvioCodigo}
              disabled={reenviando}
              className="w-full border border-zinc-700 hover:border-amber-500 text-zinc-300 hover:text-amber-500 font-semibold text-sm px-5 py-3 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
            >
              {reenviando ? "Reenviando código..." : "Reenviar código"}
            </button>

            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY_VERIFICACION);
                setEmailPendiente("");
                setCodigo("");
                setError("");
                setMensajeExito("");
                setMostrarVerificacion(false);
              }}
              className="w-full text-xs font-medium text-zinc-400 hover:text-amber-400 transition-colors cursor-pointer"
            >
              Volver al registro / usar otro correo
            </button>
          </form>
        )}

        {!mostrarVerificacion && (
          <p className="mt-4 text-center text-xs text-zinc-400">
            ¿Ya te registraste y no verificaste tu correo?{" "}
            <button
              type="button"
              onClick={() => {
                setError("");
                setMensajeExito("");
                setEmailPendiente(formulario.email.trim().toLowerCase());
                setMostrarVerificacion(true);
              }}
              className="font-semibold text-amber-500 hover:text-amber-400 transition-colors cursor-pointer"
            >
              Ingresar código
            </button>
          </p>
        )}

        <p className="mt-6 text-center text-sm text-zinc-400">
          ¿Ya tenés una cuenta?{" "}
          <Link
            to="/iniciar-sesion"
            className="font-semibold text-amber-500 hover:text-amber-400 transition-colors"
          >
            Iniciá sesión
          </Link>
        </p>
      </div>
    </section>
  );
}
