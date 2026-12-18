import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import type { Mascota } from '../types/mascota';
import ModalSolicitud from "../components/ModalSolicitud";

export default function DetalleMascota() {
  const { id } = useParams<{ id: string }>();

  const [mascota, setMascota] = useState<Mascota | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  useEffect(() => {

    const obtenerMascota = async () => {

      try {
        setCargando(true);

        const respuesta = await fetch(
          `http://localhost:4000/api/mascotas/${id}`
        );

        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.ok) {
          throw new Error(datos.message || 'Error al obtener la mascota');
        }

        setMascota(datos.mascota);

      } catch (error) {

        setError(
          error instanceof Error
            ? error.message
            : 'Ocurrió un error'
        );

      } finally {
        setCargando(false);
      }
    };

    if (id) {
      obtenerMascota();
    } else {
      setError('No se proporcionó un ID de mascota');
      setCargando(false);
    }

  }, [id]);

  if (cargando) {
    return <p>Cargando información de la mascota...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!mascota) {
    return <p>No se encontró la mascota.</p>;
  }

  return (
    <section>
      <h1 className='font-bold text-center text-4xl text-amber-500 mt-5 mb-5'>{mascota.name.toUpperCase()}</h1>
      <div className='grid grid-cols-2 justify-around gap-8 lg:grid-cols-2 xl:grid-cols-4 sm:grid-cols-1 min-h-96 mr-2 ml-2 mb-7'>
      {/* Imágenes */}
      <div className='flex flex-col items-center rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-8'>
        {mascota.images?.map((imagen, index) => (
          <img
            key={index}
            src={imagen.url}
            alt={mascota.name}
            width="500"
          />
        ))}
      </div>
      {/* Información general */}
      <div className='flex flex-col justify-around gap-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-8'>
      <h2 className='font-bold text-amber-500 text-3xl'>Información de la mascota</h2>
      <p className='font-semibold text-xl'>Especie: 
        <span className='text-amber-500'>  {mascota.species}  </span>
        </p>
      <p className='font-semibold text-xl'>Sexo: 
        <span className='text-amber-500'>  {mascota.sex}  </span>
      </p>
      <p className='font-semibold text-xl'>Edad:
       <span className='text-amber-500'>  {mascota.age || 'No especificada'}  </span>
       </p>
      <p className='font-semibold text-xl'>Tamaño: 
      <span className='text-amber-500'>  {mascota.size}  </span>
      </p>
      <p className='font-semibold text-xl'>Nivel de energía:
       <span className='text-amber-500'>  {mascota.energyLevel}  </span>
       </p>
      <p className='font-semibold text-xl'>¿Se lleva bien con niños?:
      <span className='text-amber-500'>  {mascota.goodWithKids ? 'Sí' : 'No'}  </span>
      </p>
      <p className='font-semibold text-xl'>Estado: 
      <span className='text-amber-500'>  {mascota.status}  </span>
      </p>
      </div>
      

      {/* Descripción */}
      <div className='flex flex-col justify-around gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-8'>
      <h2 className='font-bold text-amber-500 text-3xl'>Sobre mí</h2>
      <p>{mascota.description || 'Sin descripción'}</p>
      <p>{mascota.story || 'Sin historia disponible'}</p>
      </div>
   
      {/* Refugio */}
      <div className='flex flex-col justify-around gap-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-8'>
      <h2 className='font-bold text-amber-500 text-3xl'>Refugio</h2>
      <p>{typeof mascota.shelter === 'string'? mascota.shelter: 'Información del refugio disponible'}</p>
      <p>---------------------</p>
      {/* Ficha médica */}
      <h2 className='font-bold text-amber-500 text-3xl'>Ficha médica</h2>
      <p className='font-semibold text-xl'>Vacunado: 
        <span className='text-amber-500'>  {mascota.medicalRecord.vaccinated ? 'Sí' : 'No'}  </span>
       </p>
      <p className='font-semibold text-xl'> Castrado: 
        <span className='text-amber-500'>  {mascota.medicalRecord.neutered ? 'Sí' : 'No'}  </span>
      </p>
      <p className='font-semibold text-xl'>Desparasitado:
         <span className='text-amber-500'>  {mascota.medicalRecord.dewormed ? 'Sí' : 'No'}  </span>
         </p>
      <p className='font-semibold text-xl'>Observaciones:
        <span className='text-amber-500'>  {mascota.medicalRecord.notes || 'Sin observaciones'}  </span> 
      </p>
      </div>
      </div>
       <div className='flex m-8'>
       <button
         className='flex justify-center px-6 py-3.5 rounded-xl mb-5 w-3/4 bg-amber-500 text-zinc-950 font-semibold hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-colors'
         onClick={() => setModalAbierto(true)}
       >
         Solicitar adopción
       </button>

       {(mascota._id || mascota.id) && (
    <ModalSolicitud
    abierto={modalAbierto}
    onCerrar={() => setModalAbierto(false)}
    mascotaId={mascota._id ?? mascota.id!}
    nombreMascota={mascota.name}
    />
     )}
     </div>
     </section>
  );
}
   
