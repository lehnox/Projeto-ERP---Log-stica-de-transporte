import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, User, LogIn, Truck, Package, MapPin, Route } from 'lucide-react';
import Logo from '../components/Logo';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const success = await login(username, password);
      
      if (success) {
        navigate('/');
      } else {
        setError('Usuário ou senha incorretos');
        setIsLoading(false);
      }
    } catch (err) {
      setError('Erro ao fazer login. Tente novamente.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Background Azul Marinho com elementos de logística */}
      <div className="fixed inset-0 -z-10" style={{ background: 'linear-gradient(135deg, #0a1628 0%, #1a2d4a 50%, #0d1f3c 100%)' }}>
        {/* Padrão de grade sutil */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}
        />
        
        {/* Ícones de logística flutuantes */}
        <div className="absolute top-20 left-20 opacity-10 animate-pulse">
          <Truck className="h-32 w-32 text-blue-400" />
        </div>
        <div className="absolute top-40 right-32 opacity-10 animate-pulse" style={{ animationDelay: '1s' }}>
          <Package className="h-24 w-24 text-blue-300" />
        </div>
        <div className="absolute bottom-32 left-1/4 opacity-10 animate-pulse" style={{ animationDelay: '2s' }}>
          <MapPin className="h-20 w-20 text-blue-400" />
        </div>
        <div className="absolute bottom-20 right-20 opacity-10 animate-pulse" style={{ animationDelay: '1.5s' }}>
          <Route className="h-28 w-28 text-blue-300" />
        </div>
        <div className="absolute top-1/2 left-10 opacity-5 animate-pulse" style={{ animationDelay: '0.5s' }}>
          <Truck className="h-48 w-48 text-blue-500 transform -rotate-12" />
        </div>
        <div className="absolute top-1/3 right-10 opacity-5 animate-pulse" style={{ animationDelay: '2.5s' }}>
          <Package className="h-36 w-36 text-blue-400 transform rotate-12" />
        </div>

        {/* Linhas de rota estilizadas */}
        <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="routePattern" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
              <path d="M0 100 Q 50 50, 100 100 T 200 100" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="10,10" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#routePattern)" />
        </svg>

        {/* Gradientes de brilho */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* Painel esquerdo - Ilustração (visível apenas em telas grandes) */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12 relative">
        <div className="text-center max-w-md">
          <div className="relative mb-8">
            <Truck className="h-40 w-40 text-blue-400 mx-auto opacity-80" />
            <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full"></div>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Sistema de Gestão Logística</h2>
          <p className="text-blue-200/70 text-lg">
            Gerencie sua frota, motoristas, rotas e manutenções em um único lugar.
          </p>
          <div className="mt-8 flex justify-center space-x-8 text-blue-300/60">
            <div className="text-center">
              <Truck className="h-8 w-8 mx-auto mb-2" />
              <span className="text-sm">Frota</span>
            </div>
            <div className="text-center">
              <Route className="h-8 w-8 mx-auto mb-2" />
              <span className="text-sm">Rotas</span>
            </div>
            <div className="text-center">
              <Package className="h-8 w-8 mx-auto mb-2" />
              <span className="text-sm">Entregas</span>
            </div>
            <div className="text-center">
              <MapPin className="h-8 w-8 mx-auto mb-2" />
              <span className="text-sm">Rastreamento</span>
            </div>
          </div>
        </div>
      </div>

      {/* Painel direito - Formulário de Login */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div 
            className="rounded-2xl p-8 shadow-2xl animate-slide-up border border-blue-500/20"
            style={{ 
              background: 'linear-gradient(180deg, rgba(15, 30, 55, 0.95) 0%, rgba(10, 22, 40, 0.98) 100%)',
              backdropFilter: 'blur(20px)'
            }}
          >
            {/* Logo da Empresa */}
            <div className="text-center mb-8">
              <Logo size="lg" showTagline={true} className="mb-4" />
              <p className="text-blue-300/70 text-sm mt-2">Acesse sua conta</p>
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg text-sm animate-fade-in">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2 flex items-center">
                  <User className="h-4 w-4 mr-2 text-blue-400" />
                  Usuário
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-blue-500/30 bg-blue-950/50 text-white placeholder-blue-300/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  placeholder="Digite seu usuário"
                  required
                  autoFocus
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2 flex items-center">
                  <Lock className="h-4 w-4 mr-2 text-blue-400" />
                  Senha
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-blue-500/30 bg-blue-950/50 text-white placeholder-blue-300/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  placeholder="Digite sua senha"
                  required
                  disabled={isLoading}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-6 py-3.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-600 transition-all duration-300 shadow-lg hover:shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 mt-6"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Entrando...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-5 w-5" />
                    <span>Entrar</span>
                  </>
                )}
              </button>
            </form>

            {/* Créditos do Developer */}
            <div className="mt-8 pt-6 border-t border-blue-500/20">
              <div className="text-center">
                <p className="text-blue-400/60 text-xs uppercase tracking-wider mb-1">Developer</p>
                <p className="text-blue-200 text-sm font-medium">Igor de Sant'ana</p>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <p className="text-center text-blue-400/40 text-xs mt-6">
            © {new Date().getFullYear()} Todos os direitos reservados
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
