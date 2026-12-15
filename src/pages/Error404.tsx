import { Link } from "react-router";

interface Error404Props {
  motivo?: "busqueda" | "ruta";
  termino?: string;
}

export function Error404({ motivo = "ruta", termino = "" }: Error404Props) {
  const esBusqueda = motivo === "busqueda";

  return (
    <main style={{ textAlign: "center", padding: "3rem 1rem" }}>
      <h1 style={{ fontWeight: 700, color: "#dc2626" }}>Error 404</h1>

      <h3>
        {esBusqueda
          ? "No encontramos mascotas para esa búsqueda"
          : "Página no encontrada"}
      </h3>

      <p>
        {esBusqueda
          ? termino
            ? `La búsqueda "${termino}" no arrojó resultados o no es válida.`
            : "La búsqueda realizada no arrojó resultados o no es válida."
          : "La ruta a la que intentaste ingresar no existe."}
      </p>

      <div style={{ marginTop: "1.5rem" }}>
        <Link
          to="/" // CAMBIAR LA RUTA DEL BOTON VOLVER AL INICIO
          style={{
            display: "inline-block",
            padding: "0.65rem 1.2rem",
            borderRadius: "8px",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
export default Error404;