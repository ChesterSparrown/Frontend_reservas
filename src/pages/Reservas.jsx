import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  Trophy,
  Activity,
  CalendarDays,
  MapPin,
  Users,
  ShieldCheck
} from 'lucide-react';

import { useState } from 'react';

// Datos de ejemplo de reservas
const RESERVAS_DEMO = [
  {
    id: 1,
    cancha: 'Cancha Futsal A',
    cliente: 'maria.perez@upea.bo',
    deporte: 'Futsal',
    fecha: '05/12/2026',
    horaInicio: '14:00',
    horaFin: '15:00',
    estado: 'Activa'
  },
  {
    id: 2,
    cancha: 'Cancha de Fútbol B',
    cliente: 'carlos.quispe@upea.bo',
    deporte: 'Fútbol',
    fecha: '05/12/2026',
    horaInicio: '16:00',
    horaFin: '17:00',
    estado: 'Pendiente'
  }
];

export default function Reservas() {
  const [reservas, setReservas] = useState(RESERVAS_DEMO);

  // Cancelar una reserva
  const cancelarReserva = (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de cancelar esta reserva?'
    );

    if (!confirmar) return;

    setReservas((reservasActuales) =>
      reservasActuales.map((reserva) =>
        reserva.id === id
          ? { ...reserva, estado: 'Cancelada' }
          : reserva
      )
    );
  };

  // Estadísticas
  const totalReservasActivas = reservas.filter(
    (reserva) => reserva.estado === 'Activa'
  ).length;

  const totalReservasPendientes = reservas.filter(
    (reserva) => reserva.estado === 'Pendiente'
  ).length;

  const totalReservasCanceladas = reservas.filter(
    (reserva) => reserva.estado === 'Cancelada'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">

      {/* Encabezado deportivo */}
      <div className="bg-gradient-to-r from-green-950 via-green-900 to-emerald-800 text-white">

        <div className="max-w-6xl mx-auto px-4 py-10">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

            <div>
              <div className="flex items-center gap-2 text-green-200 text-sm font-semibold mb-3">
                <Activity className="w-4 h-4" />
                GESTIÓN DEPORTIVA
              </div>

              <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                Control de <span className="text-amber-400">Reservas</span>
              </h1>

              <p className="text-green-100 mt-2 text-sm md:text-base">
                Organiza los horarios y administra las reservas deportivas.
              </p>
            </div>

            <div className="hidden sm:flex items-center justify-center bg-white/10 border border-white/20 rounded-2xl p-5">
              <CalendarDays className="w-12 h-12 text-amber-400" />
            </div>

          </div>

          <div className="flex items-center gap-2 mt-8 text-sm text-green-200">
            <MapPin className="w-4 h-4" />
            <span>Panel de control de reservas</span>
          </div>

        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-5 space-y-7">

        {/* Estadísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-700 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Reservas activas
              </p>
              <p className="text-2xl font-black text-slate-800">
                {totalReservasActivas}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Reservas pendientes
              </p>
              <p className="text-2xl font-black text-slate-800">
                {totalReservasPendientes}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
              <XCircle className="w-6 h-6" />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Reservas canceladas
              </p>
              <p className="text-2xl font-black text-slate-800">
                {totalReservasCanceladas}
              </p>
            </div>
          </div>

        </div>

        {/* Información de reservas */}
        <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-start gap-4">

          <div className="p-2 bg-green-100 rounded-xl">
            <ShieldCheck className="w-6 h-6 text-green-700" />
          </div>

          <div className="text-sm text-green-950">
            <p className="font-bold mb-1">
              Reglas de las reservas deportivas
            </p>

            <p className="text-green-800 leading-relaxed">
              Los clientes pueden reservar canchas deportivas
              seleccionando el deporte, la fecha y el horario disponible.
              Una cancha no debe tener dos reservas en el mismo horario.
            </p>
          </div>

        </div>

        {/* Tabla de reservas */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          <div className="bg-green-50 px-6 py-5 border-b border-green-100">

            <div className="flex items-center gap-3">

              <div className="p-2 bg-amber-100 rounded-xl">
                <Trophy className="w-5 h-5 text-amber-600" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-green-950">
                  Reservas deportivas
                </h2>

                <p className="text-sm text-green-700 mt-1">
                  Consulta el estado de las reservas registradas.
                </p>
              </div>

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left border-collapse">

              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">

                  <th className="py-4 px-6 font-semibold">Cancha</th>
                  <th className="py-4 px-6 font-semibold">Deporte</th>
                  <th className="py-4 px-6 font-semibold">Cliente</th>
                  <th className="py-4 px-6 font-semibold">Fecha</th>
                  <th className="py-4 px-6 font-semibold">Horario</th>
                  <th className="py-4 px-6 font-semibold">Estado</th>
                  <th className="py-4 px-6 font-semibold text-right">Acción</th>

                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">

                {reservas.map((reserva) => (

                  <tr
                    key={reserva.id}
                    className="hover:bg-green-50/60 transition"
                  >

                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">

                        <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                          <Trophy className="w-4 h-4" />
                        </div>

                        <span className="font-semibold text-slate-800">
                          {reserva.cancha}
                        </span>

                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-semibold">
                        {reserva.deporte}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-slate-600">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-slate-400" />
                        {reserva.cliente}
                      </div>
                    </td>

                    <td className="py-4 px-6 text-slate-600">
                      {reserva.fecha}
                    </td>

                    <td className="py-4 px-6 text-slate-600 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-green-600" />
                        {reserva.horaInicio} - {reserva.horaFin}
                      </div>
                    </td>

                    <td className="py-4 px-6">

                      {reserva.estado === 'Activa' ? (

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Activa
                        </span>

                      ) : reserva.estado === 'Pendiente' ? (

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Pendiente
                        </span>

                      ) : (

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                          <XCircle className="w-3.5 h-3.5" />
                          Cancelada
                        </span>

                      )}

                    </td>

                    <td className="py-4 px-6 text-right">

                      {reserva.estado !== 'Cancelada' && (

                        <button
                          type="button"
                          onClick={() => cancelarReserva(reserva.id)}
                          className="inline-flex items-center gap-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold px-3 py-2 rounded-lg transition cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                          Cancelar
                        </button>

                      )}

                    </td>

                  </tr>

                ))}

                {reservas.length === 0 && (

                  <tr>
                    <td colSpan="7" className="py-12 text-center">

                      <div className="flex flex-col items-center gap-3">

                        <div className="p-4 bg-green-50 rounded-full">
                          <CalendarDays className="w-8 h-8 text-green-700" />
                        </div>

                        <p className="font-semibold text-slate-700">
                          No hay reservas registradas
                        </p>

                        <p className="text-sm text-slate-400">
                          Las nuevas reservas aparecerán en esta sección.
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
          Distrito Sport · Administración de reservas deportivas
        </div>

      </div>
    </div>
  );
}