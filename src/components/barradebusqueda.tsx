import { useState, useEffect, type FormEvent } from "react";

export interface FiltrosBusqueda {  // AGREGAR MAS OPCIONES O CAMBIARLAS DEL FILTRO DE BUSQUEDA
  termino: string;
  especie: string;
  edad: string;
}

interface Sugerencia {
  id: string | number;
  nombre: string;
  especie: string;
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

     useEffect(() => {
    const texto = termino.trim();
    if (texto.length < 2) {
      setSugerencias([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `http://localhost:3000/api/mascotas/autocompletar?q=${encodeURIComponent(texto)}`
        );
        if (res.ok) {
          const data = await res.json();
          setSugerencias(data);
          setMostrarLista(true);
          return;
        }
      } catch {
        const datosPrueba: Sugerencia[] = [
          { id: "1", nombre: "Firulais", especie: "Perro" },
          { id: "2", nombre: "Michi", especie: "Gato" },
          { id: "3", nombre: "Max", especie: "Perro" },
          { id: "4", nombre: "Luna", especie: "Gato" },
          { id: "5", nombre: "Rocky", especie: "Perro" },
          { id: "6", nombre: "Nala", especie: "Gato" },
          { id: "7", nombre: "Coco", especie: "Conejo" },
        ];
        const filtrados = datosPrueba.filter(
          (m) =>
            m.nombre.toLowerCase().includes(texto.toLowerCase()) ||
            m.especie.toLowerCase().includes(texto.toLowerCase())
        );
        setSugerencias(filtrados);
        setMostrarLista(true);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [termino]);


  const seleccionarSugerencia = (sugerencia: Sugerencia) => {
    setTermino(sugerencia.nombre);
    setMostrarLista(false);
    onBuscar({
      termino: sugerencia.nombre,
      especie: "todos",
      edad: "todas",
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onBuscar({
      termino: termino.trim(),
      especie: "todos",
      edad: "todas",
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.5rem",
        justifyContent: "center",
        maxWidth: "600px",
        margin: "0 auto",
      }}
    >
      <input
        type="search"
        value={termino}
        onChange={(e) => setTermino(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        style={{
          flex: "1 1 240px",
          padding: "0.6rem 0.9rem",
          borderRadius: "8px",
          border: "1px solid #cbd5e1",
          fontSize: "0.95rem",
        }}
      />

      <button
        type="submit"
        style={{
          padding: "0.6rem 1.1rem",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#ebbd25",
          color: "#ffffff",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Buscar
      </button>
    </form>
  );
}