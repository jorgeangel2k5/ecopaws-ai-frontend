
export default function Donar() {
  return <section className="bg-amber-50 text-zinc-900">

    <section className="border-y border-amber-400 bg-amber-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-2xl text-center bg-amber-50 rounded-xl mb-8 italic">Preguntas Frecuentes</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-center">
            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-300 shadow-xs">
              <p className="text-lg md:text-xl font-extrabold text-amber-700">
                ¿Que hacen con el dinero donado?
              </p>
              <p className="mt-2 text-sm text-zinc-700">
                Lo utilizamos en compar alimentos, insumos medicos, juguetes y en renovar los espacios en los cuales tenemos a los animales.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-300 shadow-xs">
              <p className="text-lg md:text-xl font-extrabold text-amber-700">
                ¿Puedo ayudar sin tener que donar dinero?
              </p>
              <p className="mt-2 text-sm text-zinc-700">
                Por supuesto, en EcoPaws recibimos todo tipo de ayudas, como ayuda medica para los animales, mano de obra para la renovacion de espacios, entrega de alimentos,etc.
              </p>
            </div>
            </div>
        </div>
      </section>

   <div className="grid grid-cols-1 sm:grid-cols-2 text-center">
    <div className="p-6 bg-amber-50 shadow-xs">
    <strong className="text-2xl sm:text-2xl md:text-4xl font-extrabold tracking-tight text-zinc-900 leading-tight">Para las Donaciones usamos como medio de pago 
     <span className="text-amber-500">"MERCADO PAGO"</span>
    </strong>
    </div>
    <div className="flex flex-col p-6 items-center justify-center rounded-2xl bg-orange-100 border border-amber-300 shadow-xs">
    <button className="flex max-w-sm  gap-2 bg-amber-500 hover:bg-orange-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-amber-600/30 transition-all cursor-pointer mt-2 " type="button">
    Donar $5000
    </button>
    <button className="flex max-w-sm gap-2 bg-amber-500 hover:bg-orange-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-amber-600/30 transition-all cursor-pointer mt-2 " type="button">
    Donar $10000
    </button>
    <button className="flex max-w-sm gap-2 bg-amber-500 hover:bg-orange-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-amber-600/30 transition-all cursor-pointer mt-2 " type="button">
    Donar $20000
    </button>
    <p className="text-2xl font-bold">O tambien podes donar a nuestro alias
     <span className="text-amber-500">"EcoPaws.mp.2026"</span> 
    </p>
    </div>
    </div>
    </section>;
}