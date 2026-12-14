import { Routes, Route } from "react-router";
import Layout from "../components/Layout";
import Inicio from "../pages/Inicio";
import Adoptar from "../pages/Adoptar";
import DetalleMascota from "../pages/DetalleMascota";
import ComoAyudar from "../pages/ComoAyudar";
import Donar from "../pages/Donar";
import SobreNosotros from "../pages/SobreNosotros";
import InicioSesion from "../pages/InicioSesion";
import Registro from "../pages/Registro";
import Error404 from "../pages/Error404";
import Administracion from "../pages/Administracion";
import { RutaAdmin } from "./RutasAdmin";

export default function RutasApp() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/adoptar" element={<Adoptar />} />
        <Route path="/mascota/:id" element={<DetalleMascota />} />
        <Route path="/como-ayudar" element={<ComoAyudar />} />
        <Route path="/donar" element={<Donar />} />
        <Route path="/sobre-nosotros" element={<SobreNosotros />} />
        <Route path="/iniciar-sesion" element={<InicioSesion />} />
        <Route path="/registro" element={<Registro />} />
        <Route
          path="/administracion"
          element={
            <RutaAdmin>
              <Administracion />
            </RutaAdmin>
          }
        />
        <Route path="*" element={<Error404 />} />
      </Route>
    </Routes>
  );
}