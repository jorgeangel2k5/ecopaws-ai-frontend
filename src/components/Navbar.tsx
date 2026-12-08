import { useState } from "react";
import { Link } from "react-router";

function NavbarApp() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <header className="bg-zinc-900 text-white border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-amber-500">
          EcoPaws AI
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className="text-sm font-medium hover:text-amber-400 transition-colors"
          >
            Inicio
          </Link>
          <Link
            to="/sobre-nosotros"
            className="text-sm font-medium hover:text-amber-400 transition-colors"
          >
            Sobre Nosotros
          </Link>

          {isLoggedIn && (
            <>
              <Link
                to="/adoptar"
                className="text-sm font-medium hover:text-amber-400 transition-colors"
              >
                Adoptar
              </Link>

              <Link
                to="/como-ayudar"
                className="text-sm font-medium hover:text-amber-400 transition-colors"
              >
                Como Ayudar
              </Link>

              <Link
                to="/donar"
                className="text-sm font-medium hover:text-amber-400 transition-colors"
              >
                Donar
              </Link>
            </>
          )}

          {isLoggedIn ? (
            <button
              onClick={() => setIsLoggedIn(false)}
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1.5 text-xs rounded transition-colors"
            >
              Cerrar Sesion
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/registro"
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1.5 text-xs rounded transition-colors"
              >
                Registrarse
              </Link>

              <Link
                to="/iniciar-sesion"
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1.5 text-xs rounded transition-colors"
              >
                Login
              </Link>
            </div>
          )}
        </nav>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-zinc-300 hover:text-amber-500 focus:outline-none text-2xl"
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

          {isLoggedIn && (
            <>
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
            </>
          )}

         {isLoggedIn ? (
            <button
              onClick={() => {
                setIsLoggedIn(false);
                setIsOpen(false);
              }}
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1 text-xs rounded w-fit"
            >
              Cerrar Sesion
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/registro"
                onClick={() => setIsOpen(false)}
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1 text-xs rounded w-fit"
              >
                Registrarse
              </Link>

              <Link
                to="/iniciar-sesion"
                onClick={() => setIsOpen(false)}
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1 text-xs rounded w-fit"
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