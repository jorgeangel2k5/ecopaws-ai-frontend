import { useState } from "react";
import { Link } from "react-router";

function NavbarApp() { 
  // Estado simple para abrir/cerrar el menú en celulares
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="bg-zinc-900 text-white border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        
        
        <Link to="/" className="text-xl font-bold text-amber-500">
          EcoPaws AI
        </Link>

        
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm font-medium hover:text-amber-400 transition-colors">
            Inicio
          </Link>
          <Link to="/about" className="text-sm font-medium hover:text-amber-400 transition-colors">
            Sobre Nosotros
          </Link>
          <Link to="/login" className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1.5 text-xs rounded transition-colors">
            Login
          </Link>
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
          <Link to="/" onClick={() => setIsOpen(false)} className="text-sm font-medium hover:text-amber-400">
            Inicio
          </Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className="text-sm font-medium hover:text-amber-400">
            Sobre Nosotros
          </Link>
          <Link to="/login" onClick={() => setIsOpen(false)} className="bg-amber-500 text-zinc-950 font-bold px-3 py-1 text-xs rounded w-fit">
            Login
          </Link>
        </nav>
      )}
    </header>
  );
}

export default NavbarApp;