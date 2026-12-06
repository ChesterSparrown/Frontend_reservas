import {Plus,Pencil,Trash2,Search,CheckCircle2,AlertCircle,Trophy,Activity,CalendarDays,MapPin,RefreshCw} from 'lucide-react';
import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000/api/canchas';

export default function Canchas() {
  const [canchas, setCanchas] = useState([]);
  const [nombre, setNombre] = useState('');
  const [deporte, setDeporte] = useState('');
  const [disponibilidad, setDisponibilidad] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState('');
  const [buscador, setBuscador] = useState('');
  const [cargando, setCargando] = useState(true);

  // Estadísticas
  const totalDisponibilidad = canchas.reduce(
    (suma, cancha) => suma + Number(cancha.disponibilidad || 0),
    0
  );

  const totalNoDisponibles = canchas.filter(
    (cancha) => Number(cancha.disponibilidad) <= 0
  ).length;

  const totalDisponibles = canchas.length - totalNoDisponibles;

  // Cargar canchas
  const cargarCanchas = async () => {
    try {
      setCargando(true);
      setError('');

      const res = await fetch(API_URL);

      if (!res.ok) {
        throw new Error('Error al obtener las canchas');
      }

      const data = await res.json();
      setCanchas(data);
    } catch (error) {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCanchas();
  }, []);

  // Registrar o actualizar
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const metodo = editandoId ? 'PUT' : 'POST';
    const url = editandoId
      ? `${API_URL}/${editandoId}`
      : API_URL;

    try {
      const res = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nombre,
          deporte,
          disponibilidad: Number(disponibilidad)
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Error al guardar la cancha.');
        return;
      }

      limpiarFormulario();
      await cargarCanchas();

    } catch (error) {
      setError('Error al guardar la cancha. Verifica la conexión con el servidor.');
    }
  };

  // Limpiar formulario
  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setDeporte('');
    setDisponibilidad('');
    setError('');
  };

  // Editar
  const iniciarEdicion = (cancha) => {
    setEditandoId(cancha.id);
    setNombre(cancha.nombre);
    setDeporte(cancha.deporte);
    setDisponibilidad(cancha.disponibilidad);
    setError('');
  };

  // Eliminar
  const eliminarCancha = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta cancha?')) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        throw new Error('No se pudo eliminar la cancha');
      }

      await cargarCanchas();

    } catch (error) {
      setError('Error al eliminar la cancha.');
    }
  };

  // Buscar
  const canchasFiltradas = canchas.filter((cancha) => {
    const texto = buscador.toLowerCase().trim();

    return (
      String(cancha.nombre || '').toLowerCase().includes(texto) ||
      String(cancha.deporte || '').toLowerCase().includes(texto)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-12">

      <div className="bg-gradient-to-r from-green-950 via-green-900 to-emerald-800 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

            <div>
              <div className="flex items-center gap-2 text-green-200 text-sm font-semibold mb-3">
                <Activity className="w-4 h-4" />
                PLATAFORMA DEPORTIVA
              </div>

              <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                Distrito <span className="text-amber-400">Sport</span>
              </h1>

              <p className="text-green-100 mt-2 text-sm md:text-base">
                Administra tus espacios deportivos y mantén todo bajo control.
              </p>
            </div>

            <div className="hidden sm:flex items-center justify-center bg-white/10 border border-white/20 rounded-2xl p-5">
              <Trophy className="w-12 h-12 text-amber-400" />
            </div>

          </div>

          <div className="flex items-center gap-2 mt-8 text-sm text-green-200">
            <MapPin className="w-4 h-4" />
            <span>Panel de administración deportiva</span>
          </div>

        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-5 space-y-7">

        {/* Estadísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-4 max-w-4x1 mx-auto">

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total de canchas</p>
              <p className="text-2xl font-black text-slate-800">
                {canchas.length}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-700 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Disponibles</p>
              <p className="text-2xl font-black text-slate-800">
                {totalDisponibles}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">No disponibles</p>
              <p className="text-2xl font-black text-slate-800">
                {totalNoDisponibles}
              </p>
            </div>
          </div>

          

        </div>

        {/* Formulario */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">

          <div className="bg-purple-50 px-6 py-5 border-b border-purple-100">

            <h2 className="text-lg font-bold text-purple-950 flex items-center gap-2">
              {editandoId ? (
                <>
                  <Pencil className="w-5 h-5 text-purple-700" />
                  Editar cancha
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 text-purple-700" />
                  Registrar nueva cancha
                </>
              )}
            </h2>

            <p className="text-sm text-purple-700 mt-1">
              Completa los datos del espacio deportivo.
            </p>

          </div>

          <form
            className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4"
            onSubmit={handleSubmit}
          >

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Nombre de cancha
              </label>
              <input
                type="text"
                placeholder="Ej. Cancha Central"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Tipo de deporte
              </label>
              <input
                type="text"
                placeholder="Ej. Fútbol"
                value={deporte}
                onChange={(e) => setDeporte(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Disponibilidad
              </label>
              <input
                type="number"
                min="0"
                placeholder="Cantidad"
                value={disponibilidad}
                onChange={(e) => setDisponibilidad(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition"
              />
            </div>

            <div className="flex flex-col justify-end gap-2">

              <button
                type="submit"
                className="w-full bg-purple-200 hover:bg-purple-300 text-purple-950 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {editandoId ? (
                  <>
                    <Pencil className="w-4 h-4" />
                    Actualizar
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Guardar cancha
                  </>
                )}
              </button>

              {editandoId && (
                <button
                  type="button"
                  onClick={limpiarFormulario}
                  className="text-sm text-slate-500 hover:text-slate-800"
                >
                  Cancelar edición
                </button>
              )}

            </div>

          </form>

          {error && (
            <div className="mx-6 mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-700">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </div>
            </div>
          )}

        </div>

        {/* Catálogo */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          <div className="bg-green-50 px-6 py-5 border-b border-green-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

            <div>
              <h2 className="text-lg font-bold text-green-950 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                Catálogo deportivo
              </h2>
              <p className="text-sm text-green-700 mt-1">
                Consulta y administra tus canchas registradas.
              </p>
            </div>

            <div className="flex items-center gap-2">

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />

                <input
                  type="text"
                  placeholder="Buscar cancha o deporte..."
                  value={buscador}
                  onChange={(e) => setBuscador(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-green-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                />
              </div>

              <button
                type="button"
                title="Actualizar catálogo"
                onClick={cargarCanchas}
                className="p-2.5 bg-white border border-green-200 text-green-800 rounded-xl hover:bg-green-100 transition"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left border-collapse">

              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="py-4 px-6 font-semibold">ID</th>
                  <th className="py-4 px-6 font-semibold">Nombre de cancha</th>
                  <th className="py-4 px-6 font-semibold">Deporte</th>
                  <th className="py-4 px-6 font-semibold">Disponibilidad</th>
                  <th className="py-4 px-6 font-semibold text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">

                {cargando ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-500">
                      Cargando canchas...
                    </td>
                  </tr>
                ) : canchasFiltradas.map((cancha) => (
                  <tr
                    key={cancha.id}
                    className="hover:bg-green-50/60 transition"
                  >

                    <td className="py-4 px-6 font-mono text-slate-400">
                      #{cancha.id}
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                          <Trophy className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-slate-800">
                          {cancha.nombre}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-semibold">
                        {cancha.deporte}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      {Number(cancha.disponibilidad) > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Disponible
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                          <AlertCircle className="w-3.5 h-3.5" />
                          No disponible
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">

                        <button
                          type="button"
                          title="Editar cancha"
                          onClick={() => iniciarEdicion(cancha)}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          title="Eliminar cancha"
                          onClick={() => eliminarCancha(cancha.id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {!cargando && canchasFiltradas.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-12 text-center">

                      <div className="flex flex-col items-center gap-3">
                        <div className="p-4 bg-green-50 rounded-full">
                          <Trophy className="w-8 h-8 text-green-700" />
                        </div>

                        <p className="font-semibold text-slate-700">
                          No se encontraron canchas
                        </p>

                        <p className="text-sm text-slate-400">
                          Registra una cancha para comenzar tu catálogo deportivo.
                        </p>
                      </div>

                    </td>
                  </tr>
                )}

              </tbody>
            </table>

          </div>

        </div>

        <div className="text-center text-xs text-slate-400 pt-2">
          Distrito Sport · Administración de espacios deportivos
        </div>

      </div>
    </div>
  );
}