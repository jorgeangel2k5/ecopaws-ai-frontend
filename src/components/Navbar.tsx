import { useState } from "react";
import { Link } from "react-router";
import logoEcoPaws from "../assets/imagenes/logo-ecopaws.jpg";
import { useAuth } from "../context/AuthContext";

function NavbarApp() {
  const [isOpen, setIsOpen] = useState(false);
  const { usuario, esAdmin, cerrarSesion } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-zinc-900/95 backdrop-blur-md text-white border-b border-zinc-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 text-amber-500 hover:text-amber-400 transition-colors"
        >
          <img
            src={logoEcoPaws}
            alt="EcoPaws IA Logo"
            className="w-11 h-11 object-cover rounded-full block ring-1 ring-amber-500/50"
          />
          <span className="text-lg font-bold tracking-tight whitespace-nowrap">
            EcoPaws <span className="text-white">IA</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 leading-none">
          <Link
            to="/"
            className="text-sm font-medium hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            Inicio
          </Link>
          <Link
            to="/sobre-nosotros"
            className="text-sm font-medium hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            Sobre Nosotros
          </Link>
          <Link
            to="/adoptar"
            className="text-sm font-medium hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            Adoptar
          </Link>
          <Link
            to="/como-ayudar"
            className="text-sm font-medium hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            Como Ayudar
          </Link>
          <Link
            to="/donar"
            className="text-sm font-medium hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            Donar
          </Link>

          {esAdmin && (
            <Link
              to="/administracion"
              className="text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap"
            >
              Administración
            </Link>
          )}

          {usuario ? (
            <button
              onClick={cerrarSesion}
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-2 text-xs rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              Cerrar Sesion
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/registro"
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-2 text-xs rounded transition-colors whitespace-nowrap"
              >
                Registrarse
              </Link>

              <Link
                to="/iniciar-sesion"
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-2 text-xs rounded transition-colors whitespace-nowrap"
              >
                Login
              </Link>
            </div>
          )}
        </nav>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-zinc-300 hover:text-amber-500 focus:outline-none text-2xl leading-none shrink-0"
          aria-label="Menú"
        >
          {isOpen ? "✕" : "☰"}
        </button>
      </div>

      {isOpen && (
        <nav className="md:hidden bg-zinc-800 border-t border-zinc-700 px-4 py-4 flex flex-col gap-3">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="text-sm font-medium hover:text-amber-400"
          >
            Inicio
          </Link>
          <Link
            to="/sobre-nosotros"
            onClick={() => setIsOpen(false)}
            className="text-sm font-medium hover:text-amber-400"
          >
            Sobre Nosotros
          </Link>
          <Link
            to="/adoptar"
            onClick={() => setIsOpen(false)}
            className="text-sm font-medium hover:text-amber-400 transition-colors"
          >
            Adoptar
          </Link>
          <Link
            to="/como-ayudar"
            onClick={() => setIsOpen(false)}
            className="text-sm font-medium hover:text-amber-400 transition-colors"
          >
            Como Ayudar
          </Link>
          <Link
            to="/donar"
            onClick={() => setIsOpen(false)}
            className="text-sm font-medium hover:text-amber-400 transition-colors"
          >
            Donar
          </Link>

          {esAdmin && (
            <Link
              to="/administracion"
              onClick={() => setIsOpen(false)}
              className="text-sm font-semibold text-amber-400 hover:text-amber-300"
            >
              Administración
            </Link>
          )}

          {usuario ? (
            <button
              onClick={() => {
                cerrarSesion();
                setIsOpen(false);
              }}
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1.5 text-xs rounded w-fit"
            >
              Cerrar Sesion
            </button>
          ) : (
            <div className="flex items-center gap-2 pt-1">
              <Link
                to="/registro"
                onClick={() => setIsOpen(false)}
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1.5 text-xs rounded w-fit"
              >
                Registrarse
              </Link>

              <Link
                to="/iniciar-sesion"
                onClick={() => setIsOpen(false)}
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1.5 text-xs rounded w-fit"
              >
                Login
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}

export default NavbarApp;