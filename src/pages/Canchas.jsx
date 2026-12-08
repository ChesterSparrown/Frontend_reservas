import {Plus,Pencil,Trash2,Search,CheckCircle2,AlertCircle,Clock,Hash,ImagePlus,X,Activity,Trophy,MapPin,RefreshCw,} from 'lucide-react';
import { useEffect, useState } from 'react';

const BASE_URL = 'http://localhost:3000';
const API_URL = `${BASE_URL}/api/canchas`;

const urlImagen = (url) => {
  if (!url) return null;
  return url.startsWith('http') ? url : `${BASE_URL}${url}`;
};

const portadas = [
  'from-green-600 to-emerald-700',
  'from-emerald-500 to-teal-600',
  'from-lime-500 to-green-600',
  'from-teal-500 to-cyan-600',
  'from-green-700 to-green-900',
];

const formatearHora = (hora) => (hora ? String(hora).slice(0, 5) : '--:--');

const obtenerHoraActual = () => {
  const ahora = new Date();
  return `${String(ahora.getHours()).padStart(2, '0')}:${String(
    ahora.getMinutes()
  ).padStart(2, '0')}`;
};

const estaEnHorario = (cancha) => {
  const inicio = formatearHora(cancha.hora_inicio);
  const fin = formatearHora(cancha.hora_fin);
  if (inicio === '--:--' || fin === '--:--') return true;

  const actual = obtenerHoraActual();
  if (inicio < fin) {
    return actual >= inicio && actual < fin;
  }
  return actual >= inicio || actual < fin;
};

export default function Canchas() {
  const [canchas, setCanchas] = useState([]);

  const [nombre, setNombre] = useState('');
  const [deporte, setDeporte] = useState('');
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFin, setHoraFin] = useState('20:00');

  const [imagen, setImagen] = useState(null);
  const [preview, setPreview] = useState('');

  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const [buscador, setBuscador] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [, setTick] = useState(0);

  const cargarCanchas = async () => {
    try {
      setCargando(true);
      setError('');

      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Error al obtener las canchas');

      const data = await res.json();
      setCanchas(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

    useEffect(() => {
    cargarCanchas();
  }, []);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 60000);

    return () => clearInterval(intervalo);
  }, []);

  ///guardar y editar
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const metodo = editandoId ? 'PUT' : 'POST';
    const url = editandoId ? `${API_URL}/${editandoId}` : API_URL;

    try {
      const formData = new FormData();
      formData.append('nombre', nombre);
      formData.append('deporte', deporte);
      formData.append('hora_inicio', horaInicio);
      formData.append('hora_fin', horaFin);
      if (imagen) formData.append('imagen', imagen);

      const res = await fetch(url, {
        method: metodo,
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.mensaje || data.message || 'Error al guardar la cancha.');
        return;
      }

      limpiarFormulario();
      await cargarCanchas();
    } catch (err) {
      setError('Error al guardar la cancha. Verifica la conexión con el servidor.');
    }
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setDeporte('');
    setHoraInicio('08:00');
    setHoraFin('20:00');
    setImagen(null);
    setPreview('');
    setError('');
  };

  const elegirImagen = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    if (!archivo.type.startsWith('image/')) {
      setError('El archivo debe ser una imagen (JPG, PNG o WEBP).');
      return;
    }
    if (archivo.size > 3 * 1024 * 1024) {
      setError('La imagen no puede pesar más de 3 MB.');
      return;
    }

    setError('');
    setImagen(archivo);
    setPreview(URL.createObjectURL(archivo));
  };

  const quitarImagen = () => {
    setImagen(null);
    setPreview('');
  };

  const iniciarEdicion = (cancha) => {
    setEditandoId(cancha.id);
    setNombre(cancha.nombre);
    setDeporte(cancha.deporte || cancha.tipo || '');
    setHoraInicio(
      formatearHora(cancha.hora_inicio) !== '--:--'
        ? formatearHora(cancha.hora_inicio)
        : '08:00'
    );
    setHoraFin(
      formatearHora(cancha.hora_fin) !== '--:--'
        ? formatearHora(cancha.hora_fin)
        : '20:00'
    );
    setImagen(null);
    setPreview(urlImagen(cancha.imagen_url) || '');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminarCancha = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta cancha?')) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('No se pudo eliminar la cancha');

      await cargarCanchas();
    } catch (err) {
      setError('Error al eliminar la cancha.');
    }
  };

  const totalDisponibles = canchas.filter((cancha) => estaEnHorario(cancha)).length;
  const totalNoDisponibles = canchas.length - totalDisponibles;

  const canchasFiltradas = canchas.filter((cancha) => {
    const texto = buscador.toLowerCase().trim();
    const coincide =
      String(cancha.nombre || '').toLowerCase().includes(texto) ||
      String(cancha.deporte || cancha.tipo || '').toLowerCase().includes(texto);

    const disponible = estaEnHorario(cancha);
    const pasaFiltro =
      filtro === 'todos' ||
      (filtro === 'disponibles' && disponible) ||
      (filtro === 'no_disponibles' && !disponible);

    return coincide && pasaFiltro;
  });

  const filtros = [
    { id: 'todos', texto: 'Todas', cantidad: canchas.length },
    { id: 'disponibles', texto: 'Disponibles', cantidad: totalDisponibles },
    { id: 'no_disponibles', texto: 'No disponibles', cantidad: totalNoDisponibles },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Encabezado */}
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
                Administra tus espacios deportivos y su hora de apertura y cierre.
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

      <div className="max-w-6xl mx-auto px-4 -mt-5 space-y-6">
        {/* Estadísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total de canchas</p>
              <p className="text-2xl font-black text-slate-800">{canchas.length}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-700 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Disponibles</p>
              <p className="text-2xl font-black text-slate-800">{totalDisponibles}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">No disponibles</p>
              <p className="text-2xl font-black text-slate-800">{totalNoDisponibles}</p>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div
          className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition ${
            editandoId ? 'border-amber-300 ring-2 ring-amber-100' : 'border-purple-100'
          }`}
        >
          <div className="bg-purple-50 px-6 py-5 border-b border-purple-100">
            <h2 className="text-lg font-bold text-purple-950 flex items-center gap-2">
              {editandoId ? (
                <span key="editando" className="inline-flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-purple-700" />
                  <span>Editando cancha #{editandoId}</span>
                </span>
              ) : (
                <span key="nuevo" className="inline-flex items-center gap-2">
                  <Plus className="w-5 h-5 text-purple-700" />
                  <span>Registrar nueva cancha</span>
                </span>
              )}
            </h2>
            <p className="text-sm text-purple-700 mt-1">
              Completa los datos y define a qué hora abre y a qué hora cierra la cancha.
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
                Hora de apertura
              </label>
              <input
                type="time"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Hora de cierre
              </label>
              <input
                type="time"
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition"
              />
            </div>

            {/* Imagen de la cancha */}
            <div className="md:col-span-4">
              <label className="flex items-center gap-4 p-4 border-2 border-dashed border-slate-300 hover:border-purple-400 hover:bg-purple-50/40 rounded-xl cursor-pointer transition">
                {preview ? (
                  <img
                    src={preview}
                    alt="Vista previa"
                    className="w-24 h-16 object-cover rounded-lg border border-slate-200"
                  />
                ) : (
                  <div className="w-24 h-16 rounded-lg bg-slate-100 flex items-center justify-center">
                    <ImagePlus className="w-6 h-6 text-slate-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700">
                    {preview ? 'Cambiar imagen' : 'Subir foto de la cancha'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {imagen ? imagen.name : 'JPG, PNG o WEBP · máximo 3 MB (opcional)'}
                  </p>
                </div>
                {preview && (
                  <button
                    type="button"
                    title="Quitar imagen"
                    onClick={(e) => {
                      e.preventDefault();
                      quitarImagen();
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={elegirImagen}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2 md:col-span-4 md:justify-end">
              <button
                type="submit"
                className="flex-1 md:flex-none md:px-10 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {editandoId ? (
                  <>
                    <Pencil className="w-4 h-4" />
                    Actualizar cancha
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
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold transition cursor-pointer"
                >
                  Cancelar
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

        {/* Catálogo en tarjetas */}
        <div className="space-y-4 bg-green-50/60 border border-green-100 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-green-950 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-amber-500" />
                Catálogo deportivo
              </h2>
              <p className="text-sm text-green-700">
                {canchasFiltradas.length}{' '}
                {canchasFiltradas.length === 1 ? 'cancha encontrada' : 'canchas encontradas'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2">
                <div className="relative sm:w-64 flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="Buscar cancha o deporte..."
                    value={buscador}
                    onChange={(e) => setBuscador(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-green-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                  />
                </div>

                <button
                  type="button"
                  title="Actualizar catálogo"
                  onClick={cargarCanchas}
                  className="p-2.5 bg-white border border-green-200 text-green-800 rounded-xl hover:bg-green-100 transition cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <div className="inline-flex bg-white border border-green-200 rounded-xl p-1">
                {filtros.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFiltro(f.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                      filtro === f.id
                        ? 'bg-green-700 text-white'
                        : 'text-slate-600 hover:bg-green-50'
                    }`}
                  >
                    {f.texto}
                    <span
                      className={
                        filtro === f.id ? 'ml-1.5 text-green-200' : 'ml-1.5 text-slate-400'
                      }
                    >
                      {f.cantidad}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {cargando ? (
            <div className="bg-white rounded-2xl text-center py-14 text-slate-500">
              Cargando canchas...
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {canchasFiltradas.map((cancha, i) => {
                const disponible = estaEnHorario(cancha);
                const apertura = formatearHora(cancha.hora_inicio);
                const cierre = formatearHora(cancha.hora_fin);
                const horarioTexto = `${apertura} - ${cierre}`;

                return (
                  <article
                    key={cancha.id}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300"
                  >
                    <div className="relative h-48 overflow-hidden">
                      {cancha.imagen_url ? (
                        <img
                          src={urlImagen(cancha.imagen_url)}
                          alt={cancha.nombre}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${
                            portadas[i % portadas.length]
                          } flex items-center justify-center`}
                        >
                          <Trophy className="w-14 h-14 text-white/70 group-hover:scale-110 transition duration-300" />
                        </div>
                      )}

                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="bg-white/95 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
                          #{cancha.id}
                        </span>
                        <span
                          className={`text-white text-xs font-semibold px-2.5 py-1 rounded-lg ${
                            disponible ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        >
                          {disponible ? 'Disponible' : 'No disponible'}
                        </span>
                      </div>

                      <span className="absolute top-3 right-3 bg-white/95 text-slate-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-purple-600" />
                        {horarioTexto}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3
                        className="text-xl font-semibold text-slate-900 truncate"
                        title={cancha.nombre}
                      >
                        {cancha.nombre}
                      </h3>

                      <p className="text-slate-500 mt-2 flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="truncate">
                          Abre {apertura} · Cierra {cierre}
                        </span>
                      </p>

                      <div className="flex flex-wrap gap-2 mt-4">
                        <span className="inline-flex items-center gap-1.5 bg-purple-100 text-purple-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                          <Trophy className="w-3.5 h-3.5" />
                          {cancha.deporte || cancha.tipo}
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-full">
                          <Hash className="w-3.5 h-3.5" />
                          Código {cancha.id}
                        </span>
                      </div>

                      <div className="flex justify-end gap-1 mt-4 pt-3 border-t border-slate-100">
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
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!cargando && canchasFiltradas.length === 0 && (
            <div className="bg-white border border-dashed border-green-300 rounded-2xl text-center py-14">
              <div className="p-4 bg-green-50 rounded-full w-fit mx-auto mb-3">
                <Trophy className="w-8 h-8 text-green-700" />
              </div>
              <p className="text-slate-700 font-semibold">No se encontraron canchas</p>
              <p className="text-slate-400 text-sm mt-1">
                Cambia la búsqueda o el filtro, o registra una cancha nueva arriba.
              </p>
            </div>
          )}
        </div>

        <div className="text-center text-xs text-slate-400 pt-2">
          Distrito Sport · Administración de espacios deportivos
        </div>
      </div>
    </div>
  );
}