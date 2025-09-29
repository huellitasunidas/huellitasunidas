
import { useState, useEffect } from 'react';
import { supabase } from '../../utils/supabase';

interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  popular?: boolean;
}

export default function Register() {
  const [selectedPlan, setSelectedPlan] = useState<string>('trial');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    shelterName: '',
    password: '',
    city: '',
    state: '',
    phone: ''
  });

  // Efecto para desplazarse automáticamente a la sección de planes
  useEffect(() => {
    // Esperar a que la página se cargue completamente
    const timer = setTimeout(() => {
      const plansSection = document.querySelector('[data-plans-section]');
      if (plansSection) {
        const headerHeight = 80;
        const isMobile = window.innerWidth < 768;
        
        if (isMobile) {
          // En móvil, desplazarse específicamente al Plan Prueba
          const trialPlan = document.querySelector('[data-plan="trial"]');
          if (trialPlan) {
            const offsetTop = trialPlan.getBoundingClientRect().top + window.pageYOffset - headerHeight - 40; // Aumentado de 20 a 40
            window.scrollTo({
              top: offsetTop,
              behavior: 'smooth'
            });
          }
        } else {
          // En escritorio, desplazarse a la sección completa de planes con más offset
          const offsetTop = plansSection.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20; // Agregado offset extra
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
          });
        }
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const plans: Plan[] = [
    {
      id: 'trial',
      name: 'Plan Prueba',
      price: 0,
      period: '30 días gratis',
      features: [
        'Durante el periodo de prueba, obtendrás acceso a todas las funciones sin limitaciones, incluyendo:',
        'Creación de campañas de donación',
        'Publicación de casos de adopción',
        'Panel de administración completo',
        '¡Comienza hoy y sé parte del cambio que ellos necesitan! 🐾💛'
      ]
    },
    {
      id: 'premium',
      name: 'Plan Premium',
      price: 299,
      period: 'por mes',
      popular: true,
      features: [
        'Campañas de donación ilimitadas',
        'Casos de adopción ilimitados',
        'Panel de administración completo',
        'Integración con redes sociales',
        'Herramientas de marketing'
      ]
    }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar contraseña de 6 dígitos
    if (formData.password.length !== 6 || !/^\d{6}$/.test(formData.password)) {
      alert('La contraseña debe tener exactamente 6 dígitos');
      return;
    }

    try {
      // Hash simple de la contraseña (en producción usar bcrypt)
      const passwordHash = btoa(formData.password);
      
      // Insertar usuario en Supabase
      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            username: formData.username,
            shelter_name: formData.shelterName,
            password_hash: passwordHash,
            city: formData.city,
            state: formData.state,
            phone: formData.phone,
            plan: selectedPlan
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('Error al registrar:', error);
        alert('Error al registrar. El nombre de usuario podría estar en uso.');
        return;
      }

      // Guardar datos del usuario en localStorage para el panel admin
      localStorage.setItem('user_data', JSON.stringify(data));
      
      alert('¡Registro exitoso! Redirigiendo al panel de administración...');
      window.REACT_APP_NAVIGATE('/admin');
      
    } catch (error) {
      console.error('Error:', error);
      alert('Error al procesar el registro');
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

      {!showForm ? (
        <>
          {/* Hero Section */}
          <section className="py-20 text-center">
            <div className="container mx-auto px-4">
              <h2 className="text-5xl font-bold text-gray-800 mb-6">
                Únete a Nuestra <span className="text-orange-500">Comunidad</span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-12">
                Crea tu perfil de refugio y comienza a recaudar fondos para salvar más vidas. 
                Miles de personas están esperando ayudar a tus perritos.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
                <div className="text-center">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="ri-heart-fill text-2xl text-orange-500"></i>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Recauda Fondos</h3>
                  <p className="text-gray-600 text-sm">Crea campañas para cirugías, tratamientos y cuidados especiales</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="ri-home-heart-fill text-2xl text-blue-500"></i>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Facilita Adopciones</h3>
                  <p className="text-gray-600 text-sm">Conecta a tus perritos con familias amorosas</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="ri-bar-chart-fill text-2xl text-green-500"></i>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Gestiona Todo</h3>
                  <p className="text-gray-600 text-sm">Panel completo para administrar tu refugio</p>
                </div>
              </div>
            </div>
          </section>

          {/* Plans Section */}
          <section className="py-16 bg-white" data-plans-section>
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold text-gray-800 mb-4">Elige Tu Plan</h2>
                <p className="text-xl text-gray-600">Comienza gratis y escala según tus necesidades</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                {plans.map((plan) => (
                  <div 
                    key={plan.id}
                    data-plan={plan.id}
                    className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all duration-300 cursor-pointer ${
                      selectedPlan === plan.id 
                        ? 'border-orange-500 shadow-xl scale-105' 
                        : 'border-gray-200 hover:border-orange-300 hover:shadow-xl'
                    } ${plan.popular ? 'ring-2 ring-orange-500 ring-opacity-50' : ''}`}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                        <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                          Más Popular
                        </span>
                      </div>
                    )}
                    
                    <div className="p-8">
                      <div className="text-center mb-6">
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">{plan.name}</h3>
                        <div className="mb-4">
                          {plan.price === 0 ? (
                            <span className="text-4xl font-bold text-green-500">Gratis</span>
                          ) : (
                            <div>
                              <span className="text-4xl font-bold text-gray-800">${plan.price}</span>
                              <span className="text-gray-600 ml-2">{plan.period}</span>
                            </div>
                          )}
                        </div>
                        <p className="text-gray-600">{plan.period}</p>
                      </div>

                      <ul className="space-y-3 mb-8">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start">
                            <i className="ri-check-line text-green-500 mr-3 mt-0.5 flex-shrink-0"></i>
                            <span className="text-gray-700 text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="text-center">
                        <div className={`w-6 h-6 rounded-full border-2 mx-auto ${
                          selectedPlan === plan.id 
                            ? 'bg-orange-500 border-orange-500' 
                            : 'border-gray-300'
                        }`}>
                          {selectedPlan === plan.id && (
                            <i className="ri-check-line text-white text-sm"></i>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center mt-12">
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-user-add-fill mr-2"></i>
                  Registrarse Ahora
                </button>
                <p className="text-sm text-gray-500 mt-4">
                  Sin compromisos • Cancela cuando quieras • Soporte incluido
                </p>
              </div>
            </div>
          </section>

          {/* Benefits Section */}
          <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-gray-800 mb-4">¿Por qué unirse a Huellitas Unidas?</h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Descubre todas las ventajas de formar parte de nuestra comunidad comprometida con el bienestar animal
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Primera tarjeta */}
                <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-all duration-300">
                  <div className="mb-6">
                    <img
                      src="https://readdy.ai/api/search-image?query=Heartwarming%20scene%20of%20people%20with%20big%20hearts%20helping%20rescued%20dogs%2C%20compassionate%20volunteers%20connecting%20with%20adorable%20puppies%2C%20emotional%20bond%20between%20humans%20and%20rescued%20pets%2C%20warm%20lighting%2C%20touching%20moment%20of%20solidarity%20and%20love%20for%20animals&width=400&height=300&seq=solidarity-hearts&orientation=landscape"
                      alt="Conecta con corazones solidarios"
                      className="w-full h-48 object-cover object-top rounded-xl mb-4"
                    />
                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                      <i className="ri-heart-fill text-2xl text-orange-500"></i>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Conecta con más corazones solidarios</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Publica tus casos en Huellitas Unidas y recibe apoyo económico de personas comprometidas con el bienestar animal.
                  </p>
                </div>

                {/* Segunda tarjeta */}
                <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-all duration-300">
                  <div className="mb-6">
                    <img
                      src="https://readdy.ai/api/search-image?query=Young%20woman%20working%20on%20laptop%20computer%20with%20a%20curious%20dog%20sitting%20beside%20her%20looking%20at%20the%20laptop%20screen%2C%20girl%20using%20technology%20with%20pet%20companion%2C%20modern%20workspace%20scene%20with%20dog%20watching%20computer%20screen%2C%20friendly%20interaction%20between%20person%20and%20dog%20while%20using%20laptop%2C%20cozy%20home%20office%20setting&width=400&height=300&seq=girl-laptop-dog-watching&orientation=landscape"
                      alt="Perfil personalizado del refugio"
                      className="w-full h-48 object-cover object-top rounded-xl mb-4"
                    />
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                      <i className="ri-user-settings-fill text-2xl text-blue-500"></i>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Crea un perfil personalizado con toda la información de tu refugio</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Gestiona todo desde una plataforma diseñada especialmente para refugios, con un entorno amigable, intuitivo y fácil de usar.
                  </p>
                </div>

                {/* Tercera tarjeta */}
                <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-all duration-300">
                  <div className="mb-6">
                    <img
                      src="https://readdy.ai/api/search-image?query=Animal%20shelter%20organizing%20community%20events%20and%20activities%2C%20adoption%20fair%20with%20volunteers%20and%20families%2C%20vaccination%20campaigns%20for%20rescued%20dogs%2C%20fundraising%20events%20for%20animal%20welfare%2C%20community%20gathering%20supporting%20pet%20rescue%20shelter%20with%20banners%20and%20promotional%20activities&width=400&height=300&seq=shelter-events-promotion&orientation=landscape"
                      alt="Promociona actividades del refugio"
                      className="w-full h-48 object-cover object-top rounded-xl mb-4"
                    />
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                      <i className="ri-calendar-event-fill text-2xl text-green-500"></i>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Publica y promociona las actividades de tu refugio</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Organiza jornadas de adopción, campañas de vacunación, colectas o eventos solidarios.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        /* Registration Form */
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-2xl shadow-xl p-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">Crear Cuenta</h2>
                  <p className="text-gray-600">
                    Plan seleccionado: <span className="font-semibold text-orange-500">
                      {plans.find(p => p.id === selectedPlan)?.name}
                    </span>
                  </p>
                  <button
                    onClick={() => setShowForm(false)}
                    className="text-orange-500 hover:text-orange-600 text-sm mt-2 cursor-pointer"
                  >
                    Cambiar plan
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre de Usuario *
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="usuario123"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre del Refugio *
                      </label>
                      <input
                        type="text"
                        name="shelterName"
                        value={formData.shelterName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Refugio Esperanza"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contraseña (6 dígitos) *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="123456"
                      maxLength={6}
                      pattern="\d{6}"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Debe contener exactamente 6 números</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ciudad *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Ciudad de México"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Estado *
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="CDMX"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teléfono *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="+52 55 1234 5678"
                      required
                    />
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Resumen del Plan:</h4>
                    <div className="text-sm text-gray-600">
                      <p><strong>{plans.find(p => p.id === selectedPlan)?.name}</strong></p>
                      <p>
                        {selectedPlan === 'trial' ? 'Gratis por 30 días' : '$299 MXN por mes'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="terms"
                      className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-3 rounded mt-1"
                      required
                    />
                    <label htmlFor="terms" className="ml-2 block text-sm text-gray-700">
                      Acepto los <a href="#" className="text-orange-500 hover:text-orange-600 cursor-pointer">términos y condiciones</a> y la <a href="#" className="text-orange-500 hover:text-orange-600 cursor-pointer">política de privacidad</a>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-lg font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-user-add-fill mr-2"></i>
                    Crear Cuenta y Acceder al Panel
                  </button>

                  <p className="text-center text-xs text-gray-500">
                    Al registrarte, podrás acceder inmediatamente a tu panel de administración
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <img 
              src="https://huellitas-unidas.vercel.app/Logo Huellitas Unidas.png" 
              alt="Huellitas Unidas Logo" 
              className="w-8 h-8 object-contain"
            />
            <h3 className="text-lg font-bold" style={{ fontFamily: '"Pacifico", serif' }}>Huellitas Unidas</h3>
          </div>
          <p className="text-gray-400 text-sm mb-4">
            © 2025 Huellitas Unidas. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
