import { Link } from "react-router";
import logoEcopaws from "../assets/imagenes/logo-ecopaws.jpg";

export default function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-800 bg-zinc-900 text-zinc-400">
      <div className="mx-auto max-w-6xl px-5 py-7">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-3">
          {/* Izquierda: navegación */}
          <div className="order-2 text-center md:order-1 md:text-left">
            <p className="text-sm font-semibold text-zinc-200">Navegación</p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  to="/adoptar"
                  className="hover:text-amber-400 transition-colors"
                >
                  Adoptar
                </Link>
              </li>
              <li>
                <Link
                  to="/como-ayudar"
                  className="hover:text-amber-400 transition-colors"
                >
                  Cómo ayudar
                </Link>
              </li>
              <li>
                <Link
                  to="/donar"
                  className="hover:text-amber-400 transition-colors"
                >
                  Donar
                </Link>
              </li>
            </ul>
          </div>

          {/* Centro: logo con enlace a Inicio */}
          <div className="order-1 flex flex-col items-center text-center md:order-2">
            <Link
              to="/"
              aria-label="Ir al inicio de EcoPaws IA"
              className="group inline-flex flex-col items-center gap-2"
            >
              <img
                src={logoEcopaws}
                alt="Logo de EcoPaws IA"
                className="h-12 w-12 rounded-full border border-amber-400/50 object-cover group-hover:border-amber-400 transition-colors"
              />
              <span className="text-base font-bold text-amber-400 group-hover:text-amber-300 transition-colors">
                EcoPaws IA
              </span>
            </Link>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-400">
              Adopción responsable y bienestar animal.
            </p>
          </div>

          {/* Derecha: redes sociales */}
          <div className="order-3 text-center md:text-right">
            <p className="text-sm font-semibold text-zinc-200">Canales</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center justify-center gap-2 hover:text-amber-400 transition-colors md:justify-end"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4 text-zinc-400 group-hover:text-amber-400 transition-colors"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle
                      cx="17.5"
                      cy="6.5"
                      r="1"
                      fill="currentColor"
                      stroke="none"
                    />
                  </svg>
                  <span>Instagram</span>
                </a>
              </li>

              <li>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center justify-center gap-2 hover:text-amber-400 transition-colors md:justify-end"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4 text-zinc-400 group-hover:text-amber-400 transition-colors"
                    aria-hidden="true"
                  >
                    <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H8v3.2h2.8V21h2.7z" />
                  </svg>
                  <span>Facebook</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-1 border-t border-zinc-800/80 pt-4 text-center text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {anioActual} EcoPaws IA. Todos los derechos reservados.</p>
          <p>Hecho con ❤️ para las mascotas</p>
        </div>
      </div>
    </footer>
  );
}