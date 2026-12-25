import { useEffect, useState, type FormEvent } from "react";
import {
  solicitarRecuperacion,
  restablecerPassword,
} from "../service/authService";

const COOLDOWN_SEGUNDOS = 60;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  emailInicial?: string;
}

function validarPassword(password: string) {
  const checks = {
    longitud: password.length >= 8,
    mayuscula: /[A-Z]/.test(password),
    minuscula: /[a-z]/.test(password),
    numero: /\d/.test(password),
  };

  const faltantes: string[] = [];
  if (!checks.longitud) faltantes.push("al menos 8 caracteres");
  if (!checks.mayuscula) faltantes.push("una letra mayúscula");
  if (!checks.minuscula) faltantes.push("una letra minúscula");
  if (!checks.numero) faltantes.push("un número");

  return {
    valida: PASSWORD_REGEX.test(password) && faltantes.length === 0,
    checks,
    faltantes,
  };
}

function IconoOjo({ visible }: { visible: boolean }) {
  return visible ? (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function RecuperarPasswordModal({
  isOpen,
  onClose,
  emailInicial = "",
}: Props) {
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState(emailInicial);
  const [resetPasswordCode, setResetPasswordCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmPassword, setMostrarConfirmPassword] = useState(false);

  const [cooldown, setCooldown] = useState(0);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setEmail(emailInicial || "");
    setPaso(1);
    setResetPasswordCode("");
    setPassword("");
    setConfirmPassword("");
    setMostrarPassword(false);
    setMostrarConfirmPassword(false);
    setError(null);
    setMensaje(null);
  }, [isOpen, emailInicial]);

  useEffect(() => {
    if (!isOpen || cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, cooldown]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const enviarCodigo = async (emailObjetivo: string) => {
    setError(null);
    setMensaje(null);

    const emailLimpio = emailObjetivo.trim().toLowerCase();
    if (!emailLimpio) {
      setError("Por favor, ingresá tu correo electrónico.");
      return;
    }

    setCargando(true);
    try {
      const data = await solicitarRecuperacion(emailLimpio);
      setEmail(emailLimpio);
      setMensaje(
        data.mensaje ||
          data.message ||
          "Si el correo está registrado, te enviamos un código de 6 dígitos."
      );
      setCooldown(COOLDOWN_SEGUNDOS);
      setPaso(2);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo enviar el código."
      );
    } finally {
      setCargando(false);
    }
  };

  const handleSolicitarCodigo = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await enviarCodigo(email);
  };

  const handleRestablecer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setMensaje(null);

    if (!/^\d{6}$/.test(resetPasswordCode.trim())) {
      setError("El código de recuperación debe tener 6 números.");
      return;
    }

    const evaluacion = validarPassword(password);
    if (!evaluacion.valida) {
      setError(
        `La contraseña no cumple con el formato requerido: ${evaluacion.faltantes.join(", ")}.`
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    try {
      const data = await restablecerPassword({
        email: email.trim().toLowerCase(),
        resetPasswordCode: resetPasswordCode.trim(),
        password,
      });
      setMensaje(
        data.mensaje ||
          data.message ||
          "Contraseña actualizada. Ya podés iniciar sesión."
      );
      setResetPasswordCode("");
      setPassword("");
      setConfirmPassword("");
      setMostrarPassword(false);
      setMostrarConfirmPassword(false);
      setPaso(3);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo restablecer la contraseña."
      );
    } finally {
      setCargando(false);
    }
  };

  const checksPassword = validarPassword(password).checks;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recuperar-password-titulo"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="recuperar-password-titulo" className="text-xl font-bold">
              Recuperar <span className="text-amber-500">contraseña</span>
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              {paso === 1 && "Te enviamos un código válido por 15 minutos."}
              {paso === 2 && `Código enviado a ${email}.`}
              {paso === 3 && "Tu contraseña ya fue actualizada."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="cursor-pointer rounded-lg px-2 py-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {mensaje}
          </div>
        )}

        {paso === 1 && (
          <form onSubmit={handleSolicitarCodigo} className="space-y-4">
            <div>
              <label
                htmlFor="recovery-email"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Correo electrónico
              </label>
              <input
                id="recovery-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@correo.com"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={cargando}
                className="cursor-pointer rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-amber-500/50"
              >
                {cargando ? "Enviando..." : "Enviar código"}
              </button>
            </div>
          </form>
        )}

        {paso === 2 && (
          <form onSubmit={handleRestablecer} className="space-y-4">
            <div>
              <label
                htmlFor="recovery-code"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Código de 6 dígitos
              </label>
              <input
                id="recovery-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={resetPasswordCode}
                onChange={(e) =>
                  setResetPasswordCode(e.target.value.replace(/\D/g, ""))
                }
                placeholder="123456"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm tracking-widest text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="recovery-password"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  id="recovery-password"
                  type={mostrarPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Mín. 8 caracteres, mayús, minús y número"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 pr-11 text-sm text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setMostrarPassword((prev) => !prev)}
                  aria-label={
                    mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  aria-pressed={mostrarPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-amber-400"
                >
                  <IconoOjo visible={mostrarPassword} />
                </button>
              </div>

              <ul className="mt-2 space-y-1 text-xs">
                <li
                  className={
                    checksPassword.longitud ? "text-emerald-400" : "text-zinc-400"
                  }
                >
                  {checksPassword.longitud ? "✓" : "•"} Mínimo 8 caracteres
                </li>
                <li
                  className={
                    checksPassword.mayuscula ? "text-emerald-400" : "text-zinc-400"
                  }
                >
                  {checksPassword.mayuscula ? "✓" : "•"} Al menos una mayúscula
                  (A-Z)
                </li>
                <li
                  className={
                    checksPassword.minuscula ? "text-emerald-400" : "text-zinc-400"
                  }
                >
                  {checksPassword.minuscula ? "✓" : "•"} Al menos una minúscula
                  (a-z)
                </li>
                <li
                  className={
                    checksPassword.numero ? "text-emerald-400" : "text-zinc-400"
                  }
                >
                  {checksPassword.numero ? "✓" : "•"} Al menos un número (0-9)
                </li>
              </ul>
            </div>

            <div>
              <label
                htmlFor="recovery-confirm-password"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Repetir contraseña
              </label>
              <div className="relative">
                <input
                  id="recovery-confirm-password"
                  type={mostrarConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Repetí la nueva contraseña"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 pr-11 text-sm text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setMostrarConfirmPassword((prev) => !prev)}
                  aria-label={
                    mostrarConfirmPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  aria-pressed={mostrarConfirmPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-amber-400"
                >
                  <IconoOjo visible={mostrarConfirmPassword} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full cursor-pointer rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-amber-500/50"
            >
              {cargando ? "Guardando..." : "Restablecer contraseña"}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs text-zinc-400">
              <button
                type="button"
                onClick={() => setPaso(1)}
                className="cursor-pointer underline hover:text-zinc-200"
              >
                Cambiar correo
              </button>

              <button
                type="button"
                disabled={cooldown > 0 || cargando}
                onClick={() => enviarCodigo(email)}
                className="cursor-pointer underline hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cooldown > 0 ? `Reenviar en ${cooldown}s` : "Reenviar código"}
              </button>
            </div>
          </form>
        )}

        {paso === 3 && (
          <button
            type="button"
            onClick={onClose}
            className="w-full cursor-pointer rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-600"
          >
            Volver a iniciar sesión
          </button>
        )}
      </div>
    </div>
  );
}