import { Link } from "react-router";
import logoEcoPaws from "../assets/imagenes/logo-ecopaws.jpg";

export default function SobreNosotros() {
  const pilares = [
    {
      titulo: "Adopción responsable",
      descripcion:
        "Conectamos mascotas rescatadas con familias comprometidas mediante un proceso claro, transparente y enfocado en el bienestar de cada animal.",
    },
    {
      titulo: "Inteligencia Artificial con propósito",
      descripcion:
        "Utilizamos IA para redactar historias cercanas, organizar información y agilizar la difusión de cada mascota para que encuentren hogar más rápido.",
    },
    {
      titulo: "Comunidad y ayuda solidaria",
      descripcion:
        "Impulsamos el trabajo colaborativo entre voluntarios, adoptantes y colaboradores que sostienen la red día a día.",
    },
  ];

  const desarrolladores = [
    {
      nombre: "Brandon Monzon",
      rol: "Equipo de Desarrollo",
      descripcion:
        "Colaboración en la construcción y mejora de la plataforma EcoPaws IA.",
      github: "https://github.com/",
    },
    {
      nombre: "Carla Castellano Gomez",
      rol: "Desarrolladora Backend",
      descripcion:
        "Implementación de autenticación y roles, administración backend, CRUD de mascotas, validación de solicitudes, reenvío de códigos y notificaciones por email con Brevo.",
      github: "https://github.com/",
    },
    {
      nombre: "Alvaro Cedron",
      rol: "Equipo de Desarrollo",
      descripcion:
        "Colaboración en la construcción y mejora de la plataforma EcoPaws IA.",
      github: "https://github.com/",
    },
    {
      nombre: "Matias Ramon",
      rol: "Equipo de Desarrollo",
      descripcion:
        "Colaboración en la construcción y mejora de la plataforma EcoPaws IA.",
      github: "https://github.com/",
    },
    {
      nombre: "Santiago Diaz",
      rol: "Equipo de Desarrollo",
      descripcion:
        "Colaboración en la construcción y mejora de la plataforma EcoPaws IA.",
      github: "https://github.com/",
    },
    {
      nombre: "Jorge Angel",
      rol: "Equipo de Desarrollo",
      descripcion:
        "Colaboración en el desarrollo de vistas, integración con la API y flujos de la aplicación.",
      github: "https://github.com/jorgeangel2k5",
    },
    {
      nombre: "Lautaro Luna",
      rol: "Equipo de Desarrollo",
      descripcion:
        "Colaboración en la arquitectura, servicios y conexión con la base de datos del proyecto.",
      github: "https://github.com/",
    },
    {
      nombre: "Esteban Vellido",
      rol: "Equipo de Desarrollo",
      descripcion:
        "Colaboración en la construcción y mejora de la plataforma EcoPaws IA.",
      github: "https://github.com/",
    },
  ];

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-white px-4 py-14">
      <div className="max-w-5xl mx-auto space-y-14">
        {/* Encabezado principal */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 md:p-10 shadow-2xl text-center">
          <img
            src={logoEcoPaws}
            alt="EcoPaws IA Logo"
            className="w-20 h-20 object-cover rounded-full ring-2 ring-amber-500/60 mx-auto mb-5"
          />

          <p className="text-xs font-semibold uppercase tracking-widest text-amber-500 mb-2">
            Nuestra misión
          </p>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Sobre{" "}
            <span className="text-amber-500">
              EcoPaws <span className="text-white">IA</span>
            </span>
          </h1>

          <p className="text-zinc-400 max-w-2xl mx-auto mt-4 leading-relaxed text-sm md:text-base">
            Somos una plataforma dedicada a facilitar la adopción responsable y
            potenciar el rescate animal combinando cercanía humana con
            herramientas de inteligencia artificial que ayudan a contar mejor la
            historia de cada mascota.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/adoptar"
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-colors"
            >
              Ver mascotas en adopción
            </Link>

            <Link
              to="/como-ayudar"
              className="border border-zinc-700 hover:border-amber-500 text-zinc-200 hover:text-amber-500 font-semibold text-sm px-6 py-3 rounded-xl transition-colors"
            >
              Cómo ayudar
            </Link>
          </div>
        </div>

        {/* Pilares */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pilares.map((pilar) => (
            <article
              key={pilar.titulo}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between"
            >
              <div>
                <h2 className="text-lg font-bold text-amber-500 mb-2.5">
                  {pilar.titulo}
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {pilar.descripcion}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Equipo de desarrollo */}
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-500 mb-2">
              Quiénes lo hacemos posible
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Equipo de desarrollo
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-xl mx-auto">
              EcoPaws IA es un proyecto construido en equipo con tecnología web
              moderna e inteligencia artificial aplicada al bienestar animal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {desarrolladores.map((dev) => (
              <article
                key={dev.nombre}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-base font-bold text-white">
                    {dev.nombre}
                  </h3>
                  <p className="text-xs font-semibold text-amber-500 mt-0.5 mb-2.5">
                    {dev.rol}
                  </p>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {dev.descripcion}
                  </p>
                </div>

                <a
                  href={dev.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center text-xs font-semibold text-amber-500 hover:text-amber-400 transition-colors"
                >
                  Ver GitHub →
                </a>
              </article>
            ))}
          </div>
        </div>

        {/* Cierre / Invitación */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold">
              ¿Querés ser parte de la comunidad?
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Creá tu cuenta para seguir solicitudes, colaborar o sumar tu
              granito de arena.
            </p>
          </div>

          <Link
            to="/registro"
            className="shrink-0 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-sm px-5 py-3 rounded-xl transition-colors"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
    </section>
  );
}