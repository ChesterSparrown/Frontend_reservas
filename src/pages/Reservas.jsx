import {Calendar,Clock,Plus,Search,CheckCircle2,XCircle,AlertCircle,Trophy,User,RefreshCw,} from 'lucide-react';
import { useEffect, useState } from 'react';

const BASE_URL = 'http://localhost:3000';
const RESERVAS_URL = `${BASE_URL}/api/reservas`;
const CANCHAS_URL = `${BASE_URL}/api/canchas`;

const formatoHora = (h) => (h ? String(h).slice(0, 5) : '--:--');

const fechaHoy = () => new Date().toISOString().split('T')[0];

const hayCruceHorario = (inicioA, finA, inicioB, finB) => {
  if (!inicioA || !finA || !inicioB || !finB) return false;
  return inicioA < finB && finA > inicioB;
};

export default function Reservas() {
  const [reservas, setReservas] = useState([]);
  const [canchas, setCanchas] = useState([]);

  const [canchaId, setCanchaId] = useState('');
  const [canchaNombre, setCanchaNombre] = useState('');
  const [cliente, setCliente] = useState('');
  const [deporte, setDeporte] = useState('');
  const [fecha, setFecha] = useState(fechaHoy());
  const [horaInicio, setHoraInicio] = useState('09:00');
  const [horaFin, setHoraFin] = useState('10:00');

  const [buscador, setBuscador] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      const [resReservas, resCanchas] = await Promise.all([
        fetch(RESERVAS_URL),
        fetch(CANCHAS_URL),
      ]);

      if (!resReservas.ok) {
        throw new Error('Error al cargar reservas');
      }

      const dataReservas = await resReservas.json();
      setReservas(Array.isArray(dataReservas) ? dataReservas : []);

      if (resCanchas.ok) {
        const dataCanchas = await resCanchas.json();
        const lista = Array.isArray(dataCanchas) ? dataCanchas : [];

        setCanchas(lista);

        if (lista.length > 0 && !canchaId) {
          setCanchaId(String(lista[0].id));
          setCanchaNombre(lista[0].nombre);
          setDeporte(lista[0].deporte || lista[0].tipo || '');
        }
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor de reservas.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const canchaSeleccionada = canchas.find(
    (c) => String(c.id) === String(canchaId)
  );

  const handleSeleccionCancha = (idElegido) => {
    setCanchaId(idElegido);
    setError('');

    const encontrada = canchas.find(
      (c) => String(c.id) === String(idElegido)
    );

    if (encontrada) {
      setCanchaNombre(encontrada.nombre);
      setDeporte(encontrada.deporte || encontrada.tipo || '');

      const apertura = formatoHora(encontrada.hora_inicio);
      const cierre = formatoHora(encontrada.hora_fin);

      if (apertura !== '--:--' && cierre !== '--:--' && apertura < cierre) {
        if (horaInicio < apertura || horaInicio >= cierre) {
          setHoraInicio(apertura);
        }

        if (horaFin <= apertura || horaFin > cierre) {
          setHoraFin(cierre);
        }
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    const nombreFinal = (
      canchaSeleccionada?.nombre || canchaNombre || ''
    ).trim();

    const deporteFinal = (
      deporte ||
      canchaSeleccionada?.deporte ||
      canchaSeleccionada?.tipo ||
      ''
    ).trim();

    if (
      !nombreFinal ||
      !cliente.trim() ||
      !deporteFinal ||
      !fecha ||
      !horaInicio ||
      !horaFin
    ) {
      setError('Completa todos los campos de la reserva.');
      return;
    }

    if (horaFin <= horaInicio) {
      setError('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }

    if (canchaSeleccionada) {
      const apertura = formatoHora(canchaSeleccionada.hora_inicio);
      const cierre = formatoHora(canchaSeleccionada.hora_fin);

      if (apertura !== '--:--' && cierre !== '--:--' && apertura < cierre) {
        if (horaInicio < apertura || horaFin > cierre) {
          setError(
            `La cancha "${canchaSeleccionada.nombre}" opera de ${apertura} a ${cierre}.`
          );
          return;
        }
      }
    }

    const hayCruce = reservas.some((r) => {
      const mismaFecha = String(r.fecha).slice(0, 10) === fecha;

      const mismaCancha =
        (canchaId &&
          r.cancha_id &&
          String(r.cancha_id) === String(canchaId)) ||
        String(r.cancha || '').toLowerCase() === nombreFinal.toLowerCase();

      const activa =
        String(r.estado || '').toLowerCase() !== 'cancelada';

      return (
        mismaFecha &&
        mismaCancha &&
        activa &&
        hayCruceHorario(
          horaInicio,
          horaFin,
          formatoHora(r.hora_inicio),
          formatoHora(r.hora_fin)
        )
      );
    });

    if (hayCruce) {
      setError(
        'Ya existe una reserva activa en ese horario para esta cancha y fecha.'
      );
      return;
    }

    try {
      setGuardando(true);

      const res = await fetch(RESERVAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cancha_id: canchaId ? Number(canchaId) : null,
          cancha: nombreFinal,
          cliente: cliente.trim(),
          deporte: deporteFinal,
          fecha,
          hora_inicio: horaInicio,
          hora_fin: horaFin,
          estado: 'Activa',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.mensaje || data.message || 'No se pudo registrar la reserva.'
        );
        return;
      }

      setCliente('');
      setExito('Reserva registrada correctamente.');
      await cargarDatos();
    } catch (err) {
      setError('Error de conexión al guardar la reserva.');
    } finally {
      setGuardando(false);
    }
  };

  // FUNCIÓN CORREGIDA PARA CANCELAR RESERVAS
  const cambiarEstado = async (id, nuevoEstado) => {
    setError('');
    setExito('');

    try {
      const esCancelacion = nuevoEstado === 'Cancelada';

      const url = esCancelacion
        ? `${RESERVAS_URL}/${id}/cancelar`
        : `${RESERVAS_URL}/${id}`;

      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.mensaje || data.message || 'No se pudo actualizar el estado.'
        );
        return;
      }

      setExito(`Reserva marcada como ${nuevoEstado}.`);
      await cargarDatos();
    } catch (err) {
      setError('Error al actualizar el estado de la reserva.');
    }
  };

  const reservasFiltradas = reservas.filter((r) => {
    const texto = buscador.toLowerCase().trim();

    const coincideTexto =
      String(r.cliente || '').toLowerCase().includes(texto) ||
      String(r.cancha || '').toLowerCase().includes(texto) ||
      String(r.deporte || '').toLowerCase().includes(texto);

    const estadoActual = String(r.estado || 'Activa').toLowerCase();

    const coincideEstado =
      filtroEstado === 'todas' || estadoActual === filtroEstado;

    return coincideTexto && coincideEstado;
  });

  const totalActivas = reservas.filter(
    (r) => String(r.estado || 'Activa').toLowerCase() === 'activa'
  ).length;

  const totalCanceladas = reservas.length - totalActivas;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Encabezado */}
      <div className="bg-gradient-to-r from-green-950 via-green-900 to-emerald-800 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <p className="text-green-200 text-sm font-semibold mb-2">
            DISTRITO SPORT · GESTIÓN DE TURNOS
          </p>

          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Reservas de <span className="text-amber-400">Canchas</span>
          </h1>

          <p className="text-green-100 mt-2 text-sm md:text-base">
            Agenda turnos respetando el horario de cada cancha y evitando cruces.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-5 space-y-6">
        {/* Resumen */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Total de reservas</p>
            <p className="text-2xl font-black text-slate-800 mt-1">
              {reservas.length}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Activas</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">
              {totalActivas}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Canceladas</p>
            <p className="text-2xl font-black text-rose-600 mt-1">
              {totalCanceladas}
            </p>
          </div>
        </div>

        {/* Formulario nueva reserva */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
          <div className="bg-purple-50 px-6 py-4 border-b border-purple-100 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-purple-950 flex items-center gap-2">
              <Plus className="w-5 h-5 text-purple-700" />
              Nueva reserva
            </h2>

            {canchaSeleccionada && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-purple-800 border border-purple-200 px-3 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" />
                Horario de cancha: {formatoHora(canchaSeleccionada.hora_inicio)} -{' '}
                {formatoHora(canchaSeleccionada.hora_fin)}
              </span>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Cancha
              </label>

              {canchas.length > 0 ? (
                <select
                  value={canchaId}
                  onChange={(e) => handleSeleccionCancha(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                >
                  {canchas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({formatoHora(c.hora_inicio)} - {formatoHora(c.hora_fin)})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Ej. Cancha Central"
                  value={canchaNombre}
                  onChange={(e) => setCanchaNombre(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Cliente o responsable
              </label>

              <input
                type="text"
                placeholder="Ej. Carlos Mamani"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Deporte
              </label>

              <input
                type="text"
                placeholder="Ej. Fútbol"
                value={deporte}
                onChange={(e) => setDeporte(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Fecha
              </label>

              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Hora de inicio
              </label>

              <input
                type="time"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Hora de fin
              </label>

              <input
                type="time"
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex justify-end pt-2">
              <button
                type="submit"
                disabled={guardando}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold px-8 py-3 rounded-xl inline-flex items-center gap-2 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {guardando ? 'Guardando...' : 'Registrar reserva'}
              </button>
            </div>
          </form>

          {error && (
            <div className="mx-6 mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {exito && (
            <div className="mx-6 mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{exito}</span>
            </div>
          )}
        </div>

        {/* Listado de reservas */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Reservas registradas
              </h2>

              <p className="text-sm text-slate-500">
                {reservasFiltradas.length}{' '}
                {reservasFiltradas.length === 1 ? 'reserva' : 'reservas'} mostradas
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />

                <input
                  type="text"
                  placeholder="Buscar cliente, cancha o deporte..."
                  value={buscador}
                  onChange={(e) => setBuscador(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                />
              </div>

              <div className="inline-flex bg-slate-100 rounded-xl p-1">
                {[
                  { id: 'todas', label: 'Todas' },
                  { id: 'activa', label: 'Activas' },
                  { id: 'cancelada', label: 'Canceladas' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFiltroEstado(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      filtroEstado === tab.id
                        ? 'bg-green-700 text-white'
                        : 'text-slate-600 hover:bg-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={cargarDatos}
                title="Actualizar reservas"
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          </div>

          {cargando ? (
            <div className="text-center py-12 text-slate-500">
              Cargando reservas...
            </div>
          ) : reservasFiltradas.length === 0 ? (
            <div className="text-center py-12 text-slate-400 border border-dashed border-slate-200 rounded-xl">
              No hay reservas que coincidan con el filtro.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reservasFiltradas.map((r) => {
                const cancelada =
                  String(r.estado || '').toLowerCase() === 'cancelada';

                return (
                  <article
                    key={r.id}
                    className="border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:shadow-md transition"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-400">
                          #{r.id}
                        </span>

                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            cancelada
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {cancelada ? 'Cancelada' : 'Activa'}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900">
                        {r.cancha}
                      </h3>

                      <p className="text-sm text-slate-600 flex items-center gap-2">
                        <User className="w-4 h-4 text-purple-600 shrink-0" />
                        <span className="truncate">{r.cliente}</span>
                      </p>

                      <p className="text-sm text-slate-600 flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>{r.deporte}</span>
                      </p>

                      <p className="text-sm text-slate-600 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{String(r.fecha).slice(0, 10)}</span>
                      </p>

                      <p className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                        <span>
                          {formatoHora(r.hora_inicio)} - {formatoHora(r.hora_fin)}
                        </span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                      {cancelada ? (
                        <button
                          type="button"
                          onClick={() => cambiarEstado(r.id, 'Activa')}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Reactivar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => cambiarEstado(r.id, 'Cancelada')}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancelar
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}