import { useState } from "react";
import { Outlet, useLocation } from "react-router";
import NavbarApp from "./Navbar";
import FooterApp from "./Footer";
import ModalQuizIA from "./ModalQuizIA";

export interface LayoutContextType {
  abrirQuizIA: () => void;
}

const WHATSAPP_NUMERO = "5493816803489";
const WHATSAPP_MENSAJE = encodeURIComponent(
  "¡Hola! Quisiera hacer una consulta a EcoPaws IA."
);

function Layout() {
  const [quizAbierto, setQuizAbierto] = useState(false);
  const { pathname } = useLocation();

  const abrirQuizIA = () => setQuizAbierto(true);
  const cerrarQuizIA = () => setQuizAbierto(false);

  const mostrarQuizIA =
    pathname === "/" ||
    pathname === "/adoptar" ||
    pathname.startsWith("/mascota/");

  const mostrarWhatsApp = !pathname.startsWith("/administracion");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMERO}?text=${WHATSAPP_MENSAJE}`;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-zinc-950 text-white pt-[65px]">
      <NavbarApp />
      <main className="grow">
        <Outlet context={{ abrirQuizIA } satisfies LayoutContextType} />
      </main>
      <FooterApp />

      {(mostrarQuizIA || mostrarWhatsApp) && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
          {mostrarQuizIA && (
            <button
              type="button"
              onClick={abrirQuizIA}
              className="flex items-center gap-2 rounded-full bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <span>✦</span>
              <span>Quiz IA</span>
            </button>
          )}

          {mostrarWhatsApp && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Contactar por WhatsApp"
              className="flex items-center gap-2 rounded-full bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 hover:scale-105 active:scale-95 transition-all"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.76 14.07c-.24.68-1.41 1.3-1.94 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.32-1.73-.64-3.05-1.32-5.04-4.4-5.19-4.6-.15-.2-1.24-1.65-1.24-3.15 0-1.5.78-2.23 1.06-2.54.28-.31.61-.39.81-.39.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.61.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.18-.32.4-.46.54-.15.15-.31.32-.13.63.18.31.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.31.15.49.13.67-.08.18-.2.77-.9.98-1.21.2-.31.41-.26.69-.15.28.1 1.79.84 2.1.99.31.15.51.23.59.36.08.13.08.76-.16 1.44z" />
              </svg>
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      )}

      <ModalQuizIA abierto={quizAbierto} onCerrar={cerrarQuizIA} />
    </div>
  );
}

export default Layout;