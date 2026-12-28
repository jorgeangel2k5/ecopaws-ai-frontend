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