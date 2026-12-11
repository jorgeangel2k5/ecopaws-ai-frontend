import { useState } from "react";
import { Outlet, useLocation } from "react-router";
import NavbarApp from "./Navbar";
import FooterApp from "./Footer";
import ModalQuizIA from "./ModalQuizIA";

export interface LayoutContextType {
  abrirQuizIA: () => void;
}

function Layout() {
  const [quizAbierto, setQuizAbierto] = useState(false);
  const { pathname } = useLocation();

  const abrirQuizIA = () => setQuizAbierto(true);
  const cerrarQuizIA = () => setQuizAbierto(false);

  const mostrarBotonFlotante =
    pathname === "/adoptar" || pathname.startsWith("/mascota/");

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <NavbarApp />
      <main className="grow">
        <Outlet context={{ abrirQuizIA } satisfies LayoutContextType} />
      </main>
      <FooterApp />

      {mostrarBotonFlotante && (
        <button
          type="button"
          onClick={abrirQuizIA}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-[#a85d00] px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#8f4f00] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <span>✦</span>
          <span>Quiz IA</span>
        </button>
      )}

      <ModalQuizIA abierto={quizAbierto} onCerrar={cerrarQuizIA} />
    </div>
  );
}

export default Layout;