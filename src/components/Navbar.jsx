import { Link, useLocation } from 'react-router-dom';
import { Trophy, CalendarDays, LogOut, UserCircle } from 'lucide-react';

export default function Navbar() {
  const { pathname } = useLocation();

  const linkClass = (path) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
      pathname === path
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo de Distrito Sport */}
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 p-2 rounded-xl text-white">
            <Trophy className="w-5 h-5" />
          </div>

          <span className="font-bold text-lg text-slate-800 tracking-tight">
            Distrito <span className="text-indigo-600">Sport</span>
          </span>
        </div>

        {/* Navegación */}
        <div className="flex items-center gap-2">

          <Link
            to="/canchas"
            className={linkClass('/canchas')}
          >
            <Trophy className="w-4 h-4" />
            Canchas
          </Link>

          <Link
            to="/reservas"
            className={linkClass('/reservas')}
          >
            <CalendarDays className="w-4 h-4" />
            Reservas
          </Link>

        </div>

        {/* Usuario y salir */}
        <div className="flex items-center gap-3">

          <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full">
            <UserCircle className="w-4 h-4 text-indigo-600" />

            <span className="text-xs font-semibold text-slate-700 uppercase">
              Administrador
            </span>
          </div>

          <Link
            to="/login"
            className="flex items-center gap-1.5 text-sm font-medium text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Salir</span>
          </Link>

        </div>
      </div>
    </nav>
  );
}