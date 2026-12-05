import { Plus, Pencil, Trash2, Search, BookOpen, CheckCircle2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000/api/libros';

export default function Libros() {
 //estados ////////////////////////////////////
  const [libros, setLibros] = useState([]);

  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [copias, setCopias] = useState('');

  const [editandoId, setEditandoId] = useState(null);

  const [error, setError] = useState('');

  const [buscador, setbuscador] = useState('');



 const totalCopias = libros.reduce(
  (suma, libro) => suma + Number(libro.copias_dispositivo || 0),
  0
    );

  const cargarLibros = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setLibros(data);
    } catch (error) {
      setError('No se pudo conectar con el servidor.');
    }
  }

  useEffect(() => {
      cargarLibros();
  },[])

  const handleSubmit = async(e) => {
    e.preventDefault();
    setError('');

    const metodo = editandoId ? 'PUT' : 'POST';

    const url = editandoId ? `${API_URL}/${editandoId}` : API_URL;

    try {
      const res = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          titulo,
          autor,
          copias_dispositivo: Number(copias)
        }),
      });

      const data = await res.json();

      if (!res.ok) {
          setError(data.message || 'Error al guardar libro');
          return;
      }

      limpiarFormulario();
      cargarLibros();


    } catch (error) {
      setError('Error al guardar libro');
    }
  }


  const limpiarFormulario = () => {
    setEditandoId(null);
    setTitulo('');
    setAutor('');
    setCopias('');
  }

  const iniciarEdicion = (libro) => {
    setEditandoId(libro.id);
    setTitulo(libro.titulo);
    setAutor(libro.autor);
    setCopias(libro.copias_dispositivo);
  }

/// eliminacion de libro
  const eliminarLibro = async(id) => {
    if(!window.confirm('¿Estas seguro de eliminar este libro?')) return;

    try {
      await fetch(`${API_URL}/${id}`,{
        method: 'DELETE'
      });
      cargarLibros();
    } catch (error) {
      setError('Error al eliminar libro');
    }
  }
 // buscar el libro por nombre
  const librosFiltrados = libros.filter((libro) => {
  const texto = buscador.toLowerCase().trim();
  return (
    libro.titulo.toLowerCase().includes(texto) ||
    libro.autor.toLowerCase().includes(texto)
    );
  });

  // marcador de libros agotados
const totalAgotados = libros.filter(
  (libro) => Number(libro.copias_dispositivo) <= 0
).length;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        
        {/* Tarjetas de estadísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Títulos</p>
              <p className="text-2xl font-bold text-slate-800">{ libros.length }</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Copias Disponibles</p>
              <p className="text-2xl font-bold text-slate-800">{ totalCopias} </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Agotados</p>
              <p className="text-2xl font-bold text-slate-800"> {totalAgotados} </p>
            </div>
          </div>
        </div>

        {/* Formulario de Registro */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            {
              editandoId ? 
              (
                <span key="editando" className="inline-flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-amber-600" />
                  <span>Editando libro #{editandoId}</span>

                  </span>
                
              ):(
                <span key="nuevo" className="inline-flex items-center gap-2">
                  <Plus className="w-5 h-5 text-indigo-600" />
                  <span>Registrar Nuevo Libro</span>

                </span>
              )

            }
          </h2>
          <form className="grid grid-cols-1 md:grid-cols-4 gap-4" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Título del libro"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="text"
              placeholder="Autor"
              value={autor}
              onChange={(e) => setAutor(e.target.value)}
              required
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="number"
              min="0"
              placeholder="Copias disponibles"
              value={copias}
              onChange={(e) => setCopias(e.target.value)}
              required
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {
                editandoId ? 'Actualizar Libro' : 'Guardar Libro'
              }
              {/* <Plus className="w-4 h-4" /> */}

            </button>
          </form>
        </div>

        {/* Tabla de Catálogo */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-base font-bold text-slate-800">Catálogo de Libros</h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Buscar por título o autor..."
                value={buscador}
                onChange={(e) => setbuscador(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-6 font-semibold">ID</th>
                  <th className="py-3.5 px-6 font-semibold">Título</th>
                  <th className="py-3.5 px-6 font-semibold">Autor</th>
                  <th className="py-3.5 px-6 font-semibold">Estado / Copias</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {librosFiltrados.map((libro) => (
                  <tr key={libro.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-6 font-mono text-slate-400">#{libro.id}</td>
                    <td className="py-4 px-6 font-semibold text-slate-800">{libro.titulo}</td>
                    <td className="py-4 px-6 text-slate-600">{libro.autor}</td>
                    <td className="py-4 px-6">
                      {libro.copias_dispositivo > 0 ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                          {libro.copias_dispositivo} disponibles
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                          Agotado
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          title="Editar"
                          onClick={() => iniciarEdicion(libro)}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          title="Eliminar"
                          onClick={() => eliminarLibro(libro.id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}