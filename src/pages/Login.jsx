import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trophy,
  Mail,
  Lock,
  ArrowRight,
  Volleyball,
  AlertCircle
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();

    const usuarioCorrecto = 'admin';
    const correoCorrecto = 'admin@distritosport.com';
    const contrasenaCorrecta = 'sport123';

    const datoIngresado = usuario.trim().toLowerCase();

    if (
      (datoIngresado === usuarioCorrecto ||
        datoIngresado === correoCorrecto) &&
      contrasena === contrasenaCorrecta
    ) {
      setError('');
      navigate('/canchas');
    } else {
      setError('Correo, usuario o contraseña incorrectos.');
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4 py-8">

      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">

        {/* Presentación */}
        <div className="bg-green-800 text-white p-10 flex flex-col justify-center items-center text-center">

          <div className="bg-amber-100 text-amber-600 p-4 rounded-2xl mb-5">
            <Trophy size={42} />
          </div>

          <h1 className="text-3xl font-bold tracking-wide">
            DISTRITO SPORT
          </h1>

          <p className="text-green-100 mt-3">
            Tu espacio para disfrutar del deporte.
          </p>

          <div className="flex gap-5 mt-10 text-green-100 items-center">
            <Volleyball size={30} />
            <span className="text-sm">
              Fútbol · Básquet · Vóley
            </span>
          </div>

        </div>

        {/* Formulario de acceso */}
        <div className="p-8 md:p-12 flex flex-col justify-center">

          <h2 className="text-2xl font-bold text-slate-800">
            ¡Bienvenido!
          </h2>

          <p className="text-slate-500 mt-2 mb-8">
            Ingresa tus datos para continuar.
          </p>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Usuario o correo */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Correo electrónico o nombre de usuario
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-3 focus-within:ring-2 focus-within:ring-green-200">
                <Mail size={19} className="text-green-700" />

                <input
                  type="text"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  placeholder="Ingresa tu correo o usuario"
                  className="w-full p-3 outline-none"
                  required
                />
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Contraseña
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-3 focus-within:ring-2 focus-within:ring-green-200">
                <Lock size={19} className="text-green-700" />

                <input
                  type="password"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full p-3 outline-none"
                  required
                />
              </div>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-xl text-sm">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            {/* Botón */}
            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-3 rounded-xl transition"
            >
              Iniciar sesión
              <ArrowRight size={19} />
            </button>

          </form>

          <p className="text-center text-xs text-slate-400 mt-8">
            Sistema de reservas deportivas
          </p>

        </div>
      </div>
    </div>
  );
}