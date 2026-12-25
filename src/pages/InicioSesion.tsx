import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import type { DatosLogin, Usuario } from "../types/usuario";
import logoEcoPaws from "../assets/imagenes/logo-ecopaws.jpg";
import RecuperarPasswordModal from "../components/RecuperarPasswordModal";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export default function InicioSesion() {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const [formulario, setFormulario] = useState<DatosLogin>({
    email: "",
    password: "",
  });
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cuentaSinVerificar, setCuentaSinVerificar] = useState(false);
  const [mensajeReenvio, setMensajeReenvio] = useState<string | null>(null);
  const [reenviando, setReenviando] = useState(false);
  const [modalRecuperarAbierto, setModalRecuperarAbierto] = useState(false);

  const manejarCambio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const manejarSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setMensajeReenvio(null);
    setCuentaSinVerificar(false);

    if (!formulario.email.trim() || !formulario.password.trim()) {
      setError("Por favor, completá tu correo y contraseña.");
      return;
    }

    setCargando(true);

    try {
      const respuesta = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: formulario.email.trim(),
          password: formulario.password,
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok || !data.ok) {
        const mensajeError =
          data.error ||
          data.message ||
          data.errores?.[0]?.msg ||
          data.errors?.[0]?.msg ||
          "No se pudo iniciar sesión. Verificá tus datos.";

        if (
          respuesta.status === 403 &&
          mensajeError.toLowerCase().includes("verificado")
        ) {
          setCuentaSinVerificar(true);
        }

        setError(mensajeError);
        return;
      }

      // Toma el usuario devuelto por el backend (o usa un fallback temporal)
      const datosUsuario: Usuario = data.usuario ?? {
        _id: "",
        name: formulario.email.split("@")[0],
        phone: "",
        email: formulario.email.trim(),
        role: "usuario",
        emailVerified: true,
      };

      iniciarSesion(datosUsuario, data.token ?? "");

      if (datosUsuario.role === "admin") {
        navigate("/administracion");
      } else {
        navigate("/");
      }
    } catch {
      setError("Error de conexión con el servidor. Intentá nuevamente.");
    } finally {
      setCargando(false);
    }
  };

  const manejarReenviarCodigo = async () => {
    if (!formulario.email.trim()) return;

    setReenviando(true);
    setMensajeReenvio(null);

    try {
      const respuesta = await fetch(`${API_URL}/auth/reenviar-codigo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: formulario.email.trim() }),
      });

      const data = await respuesta.json();
      setMensajeReenvio(
        data.message ||
          data.error ||
          "Revisá tu casilla de correo para verificar tu cuenta."
      );
    } catch {
      setMensajeReenvio("No se pudo reenviar el código. Intentá más tarde.");
    } finally {
      setReenviando(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
        {/* Encabezado */}
        <div className="flex flex-col items-center text-center mb-8">
          <img
            src={logoEcoPaws}
            alt="EcoPaws IA Logo"
            className="w-16 h-16 object-cover rounded-full ring-2 ring-amber-500/60 mb-4"
          />
          <h1 className="text-2xl font-bold tracking-tight">
            Bienvenido a{" "}
            <span className="text-amber-500">
              EcoPaws <span className="text-white">IA</span>
            </span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Iniciá sesión para continuar con tu cuenta
          </p>
        </div>

        {/* Alerta de error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <p>{error}</p>
            {cuentaSinVerificar && (
              <button
                type="button"
                onClick={manejarReenviarCodigo}
                disabled={reenviando}
                className="mt-2 text-xs font-semibold text-amber-400 hover:text-amber-300 underline cursor-pointer disabled:opacity-50"
              >
                {reenviando
                  ? "Reenviando código..."
                  : "Reenviar código de verificación"}
              </button>
            )}
          </div>
        )}

        {/* Alerta de reenvío de código */}
        {mensajeReenvio && (
          <div className="mb-5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {mensajeReenvio}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={manejarSubmit} className="space-y-5" noValidate>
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
              required
              value={formulario.email}
              onChange={manejarCambio}
              placeholder="ejemplo@correo.com"
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-zinc-300 mb-1.5"
            >
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={mostrarPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={formulario.password}
                onChange={manejarCambio}
                placeholder="••••••••"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-2.5 pr-20 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setMostrarPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400 hover:text-amber-400 transition-colors cursor-pointer"
              >
                {mostrarPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 text-zinc-950 font-bold text-sm px-5 py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {cargando ? "Iniciando sesión..." : "Iniciar Sesión"}
          </button>
        </form>

        {/* Recuperación de contraseña */}
        <p className="mt-5 text-center text-sm text-zinc-400">
          Si no recordás tu contraseña,{" "}
          <button
            type="button"
            onClick={() => setModalRecuperarAbierto(true)}
            className="font-semibold text-amber-500 hover:text-amber-400 underline cursor-pointer transition-colors"
          >
            hacé clic aquí
          </button>
          .
        </p>

        {/* Pie del formulario */}
        <p className="mt-3 text-center text-sm text-zinc-400">
          ¿Todavía no tenés cuenta?{" "}
          <Link
            to="/registro"
            className="font-semibold text-amber-500 hover:text-amber-400 transition-colors"
          >
            Registrate acá
          </Link>
        </p>
      </div>

      <RecuperarPasswordModal
        isOpen={modalRecuperarAbierto}
        onClose={() => setModalRecuperarAbierto(false)}
        emailInicial={formulario.email}
      />
    </section>
  );
}