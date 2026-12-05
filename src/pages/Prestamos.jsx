import { Clock, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

const PRESTAMOS_DEMO = [
  { id: 1, libro: 'Clean Code', lector: 'maria.perez@upea.bo', inicio: '25/11/2026', limite: '02/12/2026', estado: 'Activo' },
  { id: 2, libro: 'El Principito', lector: 'carlos.quispe@upea.bo', inicio: '10/11/2026', limite: '17/11/2026', estado: 'Vencido' },
];

export default function Prestamos() {
  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        
        {/* Banner de Regla de Negocio */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
          <div className="text-sm text-indigo-900">
            <span className="font-bold">Regla de negocio:</span> Cada lector puede tener un máximo de{' '}
            <span className="font-semibold">3 préstamos activos</span> simultáneos y no podrá solicitar nuevos libros si tiene entregas vencidas.
          </div>
        </div>

        {/* Tabla de Préstamos */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-800">Control de Préstamos</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-6 font-semibold">Libro</th>
                  <th className="py-3.5 px-6 font-semibold">Lector</th>
                  <th className="py-3.5 px-6 font-semibold">Fecha Préstamo</th>
                  <th className="py-3.5 px-6 font-semibold">Fecha Límite</th>
                  <th className="py-3.5 px-6 font-semibold">Estado</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {PRESTAMOS_DEMO.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-6 font-semibold text-slate-800">{p.libro}</td>
                    <td className="py-4 px-6 text-slate-600">{p.lector}</td>
                    <td className="py-4 px-6 text-slate-600">{p.inicio}</td>
                    <td className="py-4 px-6 text-slate-600">{p.limite}</td>
                    <td className="py-4 px-6">
                      {p.estado === 'Activo' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                          <Clock className="w-3.5 h-3.5" /> Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                          <AlertTriangle className="w-3.5 h-3.5" /> Vencido
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition cursor-pointer">
                        <CheckCircle2 className="w-4 h-4" />
                        Devolver
                      </button>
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