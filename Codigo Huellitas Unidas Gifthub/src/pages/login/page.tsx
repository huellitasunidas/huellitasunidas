
import { useState } from 'react';
import { supabase } from '../../utils/supabase';

export default function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(''); // Limpiar error al escribir
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Hash simple de la contraseña para comparar
      const passwordHash = btoa(formData.password);
      
      // Buscar usuario en Supabase
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', formData.username)
        .eq('password_hash', passwordHash)
        .single();

      if (error || !data) {
        setError('Nombre de usuario o contraseña incorrectos');
        setIsLoading(false);
        return;
      }

      // Crear datos de sesión con timestamp de expiración (3 horas)
      const sessionData = {
        ...data,
        loginTime: Date.now(),
        expiresAt: Date.now() + (3 * 60 * 60 * 1000) // 3 horas en milisegundos
      };

      // Guardar datos del usuario en localStorage con expiración
      localStorage.setItem('user_session', JSON.stringify(sessionData));
      
      // Verificar si es administrador maestro
      if (data.plan === 'master') {
        // Redirigir al panel de administración maestro
        window.REACT_APP_NAVIGATE('/master-admin');
      } else {
        // Redirigir al panel de administración normal
        window.REACT_APP_NAVIGATE('/admin');
      }
      
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      setError('Error al procesar el inicio de sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            <div 
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => window.REACT_APP_NAVIGATE('/')}
            >
              <img 
                src="https://huellitas-unidas.vercel.app/Logo Huellitas Unidas.png" 
                alt="Huellitas Unidas Logo" 
                className="w-12 h-12 object-contain"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: '"Pacifico", serif' }}>
                  Huellitas Unidas
                </h1>
                <p className="text-xs text-gray-600">Salvando vidas, una patita a la vez</p>
              </div>
            </div>
            
            <button 
              onClick={() => window.REACT_APP_NAVIGATE('/')}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors cursor-pointer"
            >
              <i className="ri-arrow-left-line"></i>
              <span>Volver al inicio</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex items-center justify-center min-h-[calc(100vh-80px)] py-12">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-admin-fill text-2xl text-orange-500"></i>
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Panel Administrador</h2>
              <p className="text-gray-600">Ingresa a tu cuenta de refugio</p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-center">
                  <i className="ri-error-warning-fill text-red-500 mr-2"></i>
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de Usuario
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <i className="ri-user-line text-gray-400"></i>
                  </div>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Ej: Hotepaadopta"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <i className="ri-lock-line text-gray-400"></i>
                  </div>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Ingresa tu contraseña"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <i className="ri-loader-4-line animate-spin mr-2"></i>
                    Iniciando sesión...
                  </>
                ) : (
                  <>
                    <i className="ri-login-box-line mr-2"></i>
                    Iniciar Sesión
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-4">¿No tienes cuenta?</p>
                <button
                  onClick={() => window.REACT_APP_NAVIGATE('/register')}
                  className="text-orange-500 hover:text-orange-600 font-medium transition-colors cursor-pointer"
                >
                  Registrar nuevo refugio
                </button>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                <i className="ri-shield-check-line text-2xl text-green-500 mb-2"></i>
                <h3 className="text-sm font-semibold text-gray-800">Seguro</h3>
                <p className="text-xs text-gray-600">Tus datos están protegidos</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                <i className="ri-time-line text-2xl text-blue-500 mb-2"></i>
                <h3 className="text-sm font-semibold text-gray-800">Sesión 3h</h3>
                <p className="text-xs text-gray-600">Mantén tu sesión activa</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                <i className="ri-customer-service-2-line text-2xl text-purple-500 mb-2"></i>
                <h3 className="text-sm font-semibold text-gray-800">Soporte</h3>
                <p className="text-xs text-gray-600">Ayuda cuando la necesites</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
