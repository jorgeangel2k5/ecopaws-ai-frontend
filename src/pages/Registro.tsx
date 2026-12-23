
import { useState, type FormEvent, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router";
import logoEcoPaws from "../assets/imagenes/logo-ecopaws.jpg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

// Estructura de los datos que se guardan en el formulario.
interface DatosFormulario {
  name: string;
  apellido: string;
  phone: string;
  email: string;
  password: string;
  confirmarPassword: string;
}

// Valores iniciales: todos los campos comienzan vacíos.
const FORMULARIO_INICIAL: DatosFormulario = {
  name: "",
  apellido: "",
  phone: "",
  email: "",
  password: "",
  confirmarPassword: "",
};

export default function Registro() {
  const navigate = useNavigate();

  // Guarda los datos que el usuario va escribiendo.
  const [formulario, setFormulario] =
    useState<DatosFormulario>(FORMULARIO_INICIAL);

  // Controla si se muestran las contraseñas o aparecen ocultas.
  const [mostrarPassword, setMostrarPassword] = useState(false);

  // Estados para controlar el envío y los mensajes del formulario.
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");

  // Estados para la verificación del correo electrónico.
  const [mostrarVerificacion, setMostrarVerificacion] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [verificando, setVerificando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  // Controla los cambios de los campos y aplica sus restricciones.
  const manejarCambio = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    let valorFinal = value;

    // Nombre completo: permite letras, tildes y espacios.
    // Elimina números y símbolos y limita el campo a 20 caracteres.
    if (name === "name") {
      valorFinal = value
        .replace(/[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]/g, "")
        .slice(0, 20);
    }

    // Apellido: permite letras, tildes y espacios.
    // Elimina números y símbolos y limita el campo a 10 caracteres.
    if (name === "apellido") {
      valorFinal = value
        .replace(/[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]/g, "")
        .slice(0, 10);
    }

    // Teléfono: solamente permite números y hasta 15 dígitos.
    if (name === "phone") {
      valorFinal = value.replace(/\D/g, "").slice(0, 15);
    }

    // Actualiza únicamente el campo que el usuario modificó.
    setFormulario((prev) => ({
      ...prev,
      [name]: valorFinal,
    }));

    // Limpia los mensajes cuando el usuario vuelve a escribir.
    setError("");
    setMensajeExito("");
  };

  // Valida los datos antes de enviarlos al servidor.
  const manejarSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setMensajeExito("");

    // Comprueba que todos los campos estén completos.
    if (
      !formulario.name.trim() ||
      !formulario.apellido.trim() ||
      !formulario.phone.trim() ||
      !formulario.email.trim() ||
      !formulario.password ||
      !formulario.confirmarPassword
    ) {
      setError("Completá todos los campos.");
      return;
    }

    // Comprueba que el nombre no supere los 20 caracteres.
    if (formulario.name.trim().length > 20) {
      setError("El nombre completo no puede superar los 20 caracteres.");
      return;
    }

    // Comprueba que el apellido no supere los 10 caracteres.
    if (formulario.apellido.trim().length > 10) {
      setError("El apellido no puede superar los 10 caracteres.");
      return;
    }

    // Comprueba que nombre y apellido contengan solamente letras y espacios.
    const regexNombre = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/;

    if (!regexNombre.test(formulario.name.trim())) {
      setError("El nombre completo solo puede contener letras y espacios.");
      return;
    }

    if (!regexNombre.test(formulario.apellido.trim())) {
      setError("El apellido solo puede contener letras y espacios.");
      return;
    }

    // Comprueba que el teléfono tenga entre 1 y 15 dígitos.
    if (!/^\d{1,15}$/.test(formulario.phone)) {
      setError("El teléfono debe contener solamente números y hasta 15 dígitos.");
      return;
    }

    // Comprueba que el correo tenga un formato válido.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email.trim())) {
      setError("Ingresá un correo electrónico válido.");
      return;
    }

    // La contraseña debe tener al menos 8 caracteres.
    if (formulario.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    // Comprueba que ambas contraseñas sean iguales.
    if (formulario.password !== formulario.confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);

    try {
      // Envía los datos del registro al backend.
      const respuesta = await fetch(`${API_URL}/auth/registro`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // El backend recibe el nombre y apellido juntos en el campo name.
          name: `${formulario.name.trim()} ${formulario.apellido.trim()}`,
          phone: formulario.phone.trim(),
          email: formulario.email.trim().toLowerCase(),
          password: formulario.password,
        }),
      });

      const data = await respuesta.json();

      // Si el servidor devuelve un error, lo muestra en pantalla.
      if (!respuesta.ok || !data.ok) {
        const mensaje =
          data.mensaje ||
          data.message ||
          data.error ||
          data.errores?.[0]?.msg ||
          data.errors?.[0]?.msg ||
          "No se pudo completar el registro.";

        setError(mensaje);
        return;
      }

      // Si el registro salió bien, muestra la verificación del correo.
      setMostrarVerificacion(true);
      setMensajeExito(
        data.mensaje ||
          data.message ||
          "¡Registro exitoso! Revisá tu correo e ingresá el código de 6 dígitos."
      );
    } catch {
      // Informa si no se pudo conectar con el servidor.
      setError("No se pudo conectar con el servidor. Intentá nuevamente.");
    } finally {
      // Finaliza el estado de carga.
      setCargando(false);
    }
  };

  // Verifica el código de confirmación enviado al correo.
  const manejarVerificacion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setMensajeExito("");

    if (!formulario.email.trim()) {
      setError("No se encontró el correo electrónico.");
      return;
    }

    // El código debe contener exactamente 6 números.
    if (!/^\d{6}$/.test(codigo)) {
      setError("Ingresá un código válido de 6 dígitos.");
      return;
    }

    setVerificando(true);

    try {
      // Envía el correo y el código para verificar la cuenta.
      const respuesta = await fetch(`${API_URL}/auth/verificar-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formulario.email.trim().toLowerCase(),
          verificationCode: codigo,
        }),
      });

      const data = await respuesta.json();

      // Si el código no es válido, muestra el error.
      if (!respuesta.ok || !data.ok) {
        setError(
          data.mensaje ||
            data.message ||
            data.error ||
            "No se pudo verificar el correo."
        );
        return;
      }

      // Guarda el correo para enviarlo a la pantalla de inicio de sesión.
      const correoVerificado = formulario.email.trim().toLowerCase();

      // Limpia el formulario una vez que la cuenta fue verificada.
      setFormulario(FORMULARIO_INICIAL);
      setMostrarPassword(false);
      setCodigo("");
      setMostrarVerificacion(false);
      setError("");
      setMensajeExito("");

      // Redirige al usuario a la pantalla de inicio de sesión.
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

  // Permite solicitar nuevamente el código de verificación.
  const manejarReenvioCodigo = async () => {
    setError("");
    setMensajeExito("");
    setReenviando(true);

    try {
      // Solicita al backend que envíe otro código al correo registrado.
      const respuesta = await fetch(`${API_URL}/auth/reenviar-codigo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formulario.email.trim().toLowerCase(),
        }),
      });

      const data = await respuesta.json();

      // Si el servidor no pudo enviar el código, muestra el error.
      if (!respuesta.ok || !data.ok) {
        setError(
          data.mensaje ||
            data.message ||
            data.error ||
            "No se pudo reenviar el código."
        );
        return;
      }

      // Informa que se envió un nuevo código.
      setMensajeExito(
        data.mensaje ||
          data.message ||
          "Te enviamos un nuevo código a tu correo."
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

        {/* Logo y encabezado del formulario. */}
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

        {/* Mensaje de error en color rojo. */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Mensaje de éxito en color verde. */}
        {mensajeExito && (
          <div className="mb-5 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            {mensajeExito}
          </div>
        )}

        {/* Muestra el registro o la verificación según el estado. */}
        {!mostrarVerificacion ? (
          <form onSubmit={manejarSubmit} className="space-y-5" noValidate>

            {/* Campo de nombre completo: máximo 20 caracteres. */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Nombre completo
              </label>

              <input
                id="name"
                name="name"
                type="text"
                autoComplete="given-name"
                maxLength={20}
                value={formulario.name}
                onChange={manejarCambio}
                placeholder="Ingresá tu nombre completo"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
            </div>

            {/* Campo de apellido: máximo 10 caracteres. */}
            <div>
              <label
                htmlFor="apellido"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Apellido
              </label>

              <input
                id="apellido"
                name="apellido"
                type="text"
                autoComplete="family-name"
                maxLength={10}
                value={formulario.apellido}
                onChange={manejarCambio}
                placeholder="Ingresá tu apellido"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
            </div>

            {/* Campo de teléfono: solamente números y hasta 15 dígitos. */}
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
                inputMode="numeric"
                autoComplete="tel"
                maxLength={15}
                value={formulario.phone}
                onChange={manejarCambio}
                placeholder="Ej: 3815551234"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
            </div>

            {/* Campo de correo electrónico. */}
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
                autoComplete="email"
                value={formulario.email}
                onChange={manejarCambio}
                placeholder="ejemplo@correo.com"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
            </div>

            {/* Campo de contraseña: mínimo 8 caracteres. */}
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
                autoComplete="new-password"
                minLength={8}
                value={formulario.password}
                onChange={manejarCambio}
                placeholder="Mínimo 8 caracteres"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
            </div>

            {/* Campo para confirmar la contraseña. */}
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
                autoComplete="new-password"
                minLength={8}
                value={formulario.confirmarPassword}
                onChange={manejarCambio}
                placeholder="Repetí tu contraseña"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
            </div>

            {/* Permite mostrar u ocultar ambas contraseñas. */}
            <label className="flex items-center gap-2 text-sm text-zinc-400">
              <input
                type="checkbox"
                checked={mostrarPassword}
                onChange={(e) => setMostrarPassword(e.target.checked)}
                className="accent-amber-500"
              />
              Mostrar contraseñas
            </label>

            {/* Botón de registro: se desactiva mientras se envían los datos. */}
            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 text-zinc-950 font-bold text-sm px-5 py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {cargando ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>
        ) : (
          /* Formulario de verificación del correo electrónico. */
          <form onSubmit={manejarVerificacion} className="space-y-5">
            <div>
              <label
                htmlFor="codigo"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Código de verificación
              </label>

              {/* El código solamente acepta 6 números. */}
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

            {/* Botón para verificar el correo. */}
            <button
              type="submit"
              disabled={verificando}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 text-zinc-950 font-bold text-sm px-5 py-3 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {verificando ? "Verificando..." : "Verificar correo"}
            </button>

            {/* Botón para solicitar otro código de verificación. */}
            <button
              type="button"
              onClick={manejarReenvioCodigo}
              disabled={reenviando}
              className="w-full border border-zinc-700 hover:border-amber-500 text-zinc-300 hover:text-amber-500 font-semibold text-sm px-5 py-3 rounded-xl transition-colors disabled:opacity-50"
            >
              {reenviando ? "Reenviando código..." : "Reenviar código"}
            </button>
          </form>
        )}

        {/* Enlace para usuarios que ya tienen una cuenta. */}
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
