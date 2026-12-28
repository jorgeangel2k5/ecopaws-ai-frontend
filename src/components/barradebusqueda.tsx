import { useEffect, useRef, useState, type SubmitEvent } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export interface FiltrosBusqueda {
  termino: string;
  especie: string;
  edad: string;
}

interface Sugerencia {
  _id: string;
  name: string;
  species: string;
}

interface BarraDeBusquedaProps {
  placeholder?: string;
  onBuscar: (filtros: FiltrosBusqueda) => void;
}

export function BarraDeBusqueda({
  placeholder = "Buscar mascota por nombre, especie o edad...",
  onBuscar,
}: BarraDeBusquedaProps) {
  const [termino, setTermino] = useState("");
  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([]);
  const [mostrarLista, setMostrarLista] = useState(false);
  const [buscandoSugerencias, setBuscandoSugerencias] = useState(false);
  const contenedorRef = useRef<HTMLFormElement>(null);

  // Cerrar el desplegable al hacer clic fuera
  useEffect(() => {
    const manejarClickAfuera = (e: MouseEvent) => {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(e.target as Node)
      ) {
        setMostrarLista(false);
      }
    };

    document.addEventListener("mousedown", manejarClickAfuera);
    return () => document.removeEventListener("mousedown", manejarClickAfuera);
  }, []);

  // Buscar sugerencias reales con debounce y cancelación
  useEffect(() => {
    const texto = termino.trim();
    if (texto.length < 2) {
      setSugerencias([]);
      setMostrarLista(false);
      setBuscandoSugerencias(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBuscandoSugerencias(true);
      try {
        const res = await fetch(
          `${API_URL}/mascotas/autocompletar?q=${encodeURIComponent(texto)}`,
          { signal: controller.signal }
        );

        if (!res.ok) {
          setSugerencias([]);
          setMostrarLista(false);
          return;
        }

        const data = await res.json();
        const lista = Array.isArray(data) ? (data as Sugerencia[]) : [];
        setSugerencias(lista);
        setMostrarLista(lista.length > 0);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSugerencias([]);
          setMostrarLista(false);
        }
      } finally {
        if (!controller.signal.aborted) {
          setBuscandoSugerencias(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [termino]);

  const seleccionarSugerencia = (sugerencia: Sugerencia) => {
    setTermino(sugerencia.name);
    setMostrarLista(false);
    onBuscar({
      termino: sugerencia.name,
      especie: "todos",
      edad: "todas",
    });
  };

  const manejarCambio = (valor: string) => {
    setTermino(valor);
    if (valor.trim() === "") {
      onBuscar({
        termino: "",
        especie: "todos",
        edad: "todas",
      });
    }
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMostrarLista(false);
    onBuscar({
      termino: termino.trim(),
      especie: "todos",
      edad: "todas",
    });
  };

  return (
    <form
      ref={contenedorRef}
      onSubmit={handleSubmit}
      role="search"
      className="relative mx-auto flex max-w-xl flex-wrap justify-center gap-2"
    >
      <div className="relative min-w-[240px] flex-1">
        <input
          type="search"
          value={termino}
          onChange={(e) => manejarCambio(e.target.value)}
          onFocus={() => {
            if (sugerencias.length > 0) setMostrarLista(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setMostrarLista(false);
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white placeholder-zinc-400 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30"
        />

        {mostrarLista && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900 text-left shadow-xl"
          >
            {sugerencias.map((sugerencia) => (
              <li key={sugerencia._id} role="option" aria-selected={false}>
                <button
                  type="button"
                  onClick={() => seleccionarSugerencia(sugerencia)}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-zinc-100 transition hover:bg-zinc-800"
                >
                  <span className="font-medium capitalize">
                    {sugerencia.name}
                  </span>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium capitalize text-amber-400">
                    {sugerencia.species}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {buscandoSugerencias && !mostrarLista && termino.trim().length >= 2 && (
          <span className="sr-only">Buscando sugerencias...</span>
        )}
      </div>

      <button
        type="submit"
        className="cursor-pointer rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
      >
        Buscar
      </button>
    </form>
  );
}
