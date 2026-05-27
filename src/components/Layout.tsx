import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Fuel, 
  TrendingUp, 
  Wrench, 
  Trophy, 
  Users, 
  UserCheck, 
  Truck, 
  Route,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  Shield,
  Eye,
  UserCog,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  UserCircle,
  Filter,
  MapPin,
  Bot
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import ExportButton from './ExportButton';
import DateFilters from './DateFilters';
import Card from './Card';
import Logo from './Logo';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { exportMultipleSheets, ExportColumn } from '../utils/exportExcel';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAdmin } = useAuth();
  const { abastecimentos, manutencoes, veiculos, motoristas, dashboardFilters, dashboardShowFilters, setDashboardFilters, setDashboardShowFilters } = useApp();
  
  // Verificar se estamos no Dashboard
  const isDashboard = location.pathname === '/';
  
  // Função de exportação do Dashboard
  const handleExportDashboard = () => {
    const abastecimentosCols: ExportColumn[] = [
      { header: 'Data', key: 'data', width: 12 },
      { header: 'Veículo', key: 'veiculo', width: 20 },
      { header: 'Litros', key: 'litros', width: 10 },
      { header: 'Valor (R$)', key: 'valor', width: 12 },
      { header: 'KM Atual', key: 'kmAtual', width: 12 },
      { header: 'Posto', key: 'posto', width: 20 },
    ];

    const manutencoesCols: ExportColumn[] = [
      { header: 'Data', key: 'data', width: 12 },
      { header: 'Veículo', key: 'veiculo', width: 20 },
      { header: 'Motorista', key: 'motorista', width: 20 },
      { header: 'Tipo', key: 'tipo', width: 15 },
      { header: 'Descrição', key: 'descricao', width: 30 },
      { header: 'Valor (R$)', key: 'valor', width: 12 },
      { header: 'KM', key: 'kmVeiculo', width: 12 },
    ];

    const veiculosCols: ExportColumn[] = [
      { header: 'Modelo', key: 'modelo', width: 25 },
      { header: 'Placa', key: 'placa', width: 12 },
      { header: 'Ano', key: 'ano', width: 8 },
      { header: 'Tipo', key: 'tipo', width: 15 },
      { header: 'KM Atual', key: 'kmAtual', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
    ];

    const motoristasCols: ExportColumn[] = [
      { header: 'Nome', key: 'nome', width: 25 },
      { header: 'CNH', key: 'cnh', width: 15 },
      { header: 'Categoria', key: 'categoriaCNH', width: 12 },
      { header: 'Selo', key: 'selo', width: 10 },
      { header: 'Escala', key: 'escala', width: 10 },
      { header: 'Multas', key: 'multas', width: 10 },
      { header: 'Telefone', key: 'telefone', width: 15 },
    ];

    const hoje = new Date();
    const mesFiltro = dashboardFilters.mes !== undefined ? dashboardFilters.mes : hoje.getMonth();
    const anoFiltro = dashboardFilters.ano !== undefined ? dashboardFilters.ano : hoje.getFullYear();

    const abastecimentosFiltrados = abastecimentos.filter(a => {
      const data = new Date(a.data);
      if (dashboardFilters.ano !== undefined && data.getFullYear() !== dashboardFilters.ano) return false;
      if (dashboardFilters.mes !== undefined && data.getMonth() !== dashboardFilters.mes) return false;
      if (dashboardFilters.dia !== undefined && data.getDate() !== dashboardFilters.dia) return false;
      return true;
    });

    const manutencoesFiltradas = manutencoes.filter(m => {
      const data = new Date(m.data);
      if (dashboardFilters.ano !== undefined && data.getFullYear() !== dashboardFilters.ano) return false;
      if (dashboardFilters.mes !== undefined && data.getMonth() !== dashboardFilters.mes) return false;
      if (dashboardFilters.dia !== undefined && data.getDate() !== dashboardFilters.dia) return false;
      return true;
    });

    const abastecimentosData = abastecimentosFiltrados.map(a => ({
      data: format(new Date(a.data), 'dd/MM/yyyy', { locale: ptBR }),
      veiculo: veiculos.find(v => v.id === a.veiculoId)?.modelo || 'N/A',
      litros: a.litros,
      valor: a.valor,
      kmAtual: a.kmAtual,
      posto: a.posto || 'N/A',
    }));

    const manutencoesData = manutencoesFiltradas.map(m => ({
      data: format(new Date(m.data), 'dd/MM/yyyy', { locale: ptBR }),
      veiculo: veiculos.find(v => v.id === m.veiculoId)?.modelo || 'N/A',
      motorista: motoristas.find(mot => mot.id === m.motoristaId)?.nome || 'N/A',
      tipo: m.tipo,
      descricao: m.descricao,
      valor: m.valor,
      kmVeiculo: m.kmVeiculo,
    }));

    const veiculosData = veiculos.map(v => ({
      modelo: v.modelo,
      placa: v.placa,
      ano: v.ano,
      tipo: v.tipo,
      kmAtual: v.kmAtual,
      status: v.status,
    }));

    const motoristasData = motoristas.map(m => ({
      nome: m.nome,
      cnh: m.cnh || 'N/A',
      categoriaCNH: m.categoriaCNH || 'N/A',
      selo: m.selo || 'N/A',
      escala: m.escala || 'N/A',
      multas: m.multas || 0,
      telefone: m.telefone || 'N/A',
    }));

    const combustivelMes = abastecimentosFiltrados.reduce((acc, a) => acc + a.litros, 0);
    const gastoManutencaoMes = manutencoesFiltradas.reduce((acc, m) => acc + m.valor, 0);

    exportMultipleSheets([
      { name: 'Resumo', data: [{ 
        'Combustível do Mês (L)': combustivelMes.toFixed(2),
        'Gasto Manutenção (R$)': gastoManutencaoMes.toFixed(2),
        'Veículos Ativos': veiculos.filter(v => v.status === 'ativo').length,
        'Motoristas': motoristas.length,
        'Abastecimentos do Mês': abastecimentosData.length,
        'Manutenções do Mês': manutencoesData.length,
      }], columns: [
        { header: 'Combustível do Mês (L)', key: 'Combustível do Mês (L)', width: 20 },
        { header: 'Gasto Manutenção (R$)', key: 'Gasto Manutenção (R$)', width: 20 },
        { header: 'Veículos Ativos', key: 'Veículos Ativos', width: 15 },
        { header: 'Motoristas', key: 'Motoristas', width: 15 },
        { header: 'Abastecimentos do Mês', key: 'Abastecimentos do Mês', width: 20 },
        { header: 'Manutenções do Mês', key: 'Manutenções do Mês', width: 20 },
      ]},
      { name: 'Abastecimentos', data: abastecimentosData, columns: abastecimentosCols },
      { name: 'Manutenções', data: manutencoesData, columns: manutencoesCols },
      { name: 'Veículos', data: veiculosData, columns: veiculosCols },
      { name: 'Motoristas', data: motoristasData, columns: motoristasCols },
    ], 'Dashboard_Completo');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/kpis', icon: TrendingUp, label: 'KPI' },
    { path: '/combustivel', icon: Fuel, label: 'Combustível' },
    { path: '/manutencoes', icon: Wrench, label: 'Manutenção' },
    { path: '/gerenciamento-frota', icon: Truck, label: 'Gerenciamento de Frota' },
    { path: '/organograma', icon: Users, label: 'Efetivo' },
    { path: '/gerador-rota', icon: Route, label: 'Roteirização' },
    { path: '/rota-extra', icon: MapPin, label: 'Rota Extra' },
    { path: '/rpa', icon: Bot, label: 'RPA' },
    { path: '/ranking-veiculos', icon: Trophy, label: 'Rankings' },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden flex">
      {/* Background Azul Marinho Profissional */}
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
        
        {/* Gradientes de brilho sutis */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 right-0 w-64 h-64 bg-blue-700/5 rounded-full blur-3xl"></div>
      </div>

      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          border-r border-blue-500/20
          transform transition-all duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0 lg:w-20'}
        `}
        style={{ 
          background: 'linear-gradient(180deg, rgba(15, 30, 55, 0.98) 0%, rgba(10, 22, 40, 0.99) 100%)',
          backdropFilter: 'blur(20px)'
        }}
      >
        <div className="flex flex-col h-full">
          {/* Logo e Toggle */}
          <div className={`flex items-center ${sidebarOpen ? 'justify-between' : 'justify-center'} p-4 border-b border-blue-500/20`}>
            {sidebarOpen ? (
              <>
                <div className="flex items-center space-x-3">
                  <Logo size="sm" className="flex-shrink-0" />
                  <span className="text-lg font-bold text-white">
                    Gerencial
                  </span>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 rounded-lg text-secondary hover:text-primary hover:bg-white/10 transition-all duration-300 lg:block hidden"
                  aria-label="Colapsar menu"
                  title="Colapsar menu"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg text-secondary hover:text-primary hover:bg-white/10 transition-all duration-300 lg:block hidden w-full flex items-center justify-center"
                aria-label="Expandir menu"
                title="Expandir menu"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-lg text-secondary hover:text-primary hover:bg-white/10 transition-all duration-300 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`
                    group relative flex items-center px-4 py-3 rounded-lg
                    text-sm font-medium transition-all duration-300
                    ${isActive
                      ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                      : 'text-blue-200/70 hover:text-white hover:bg-blue-500/10'
                    }
                    ${!sidebarOpen ? 'justify-center' : ''}
                  `}
                  title={!sidebarOpen ? item.label : ''}
                >
                  <Icon className={`h-5 w-5 transition-transform duration-300 ${isActive ? 'text-blue-400' : 'group-hover:scale-110'} ${!sidebarOpen ? 'mr-0' : 'mr-3'}`} />
                  {sidebarOpen && (
                    <>
                      <span className="flex-1">{item.label}</span>
                    </>
                  )}
                  {!sidebarOpen && (
                    <div 
                      className="absolute left-full ml-2 px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300 whitespace-nowrap z-50 shadow-lg text-white"
                      style={{ background: 'rgba(15, 30, 55, 0.95)', border: '1px solid rgba(59, 130, 246, 0.3)' }}
                    >
                      {item.label}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Theme Toggle */}
          <div className="p-4 border-t border-blue-500/20">
            <button
              onClick={toggleTheme}
              className={`w-full p-2 rounded-lg text-blue-200/70 hover:text-white hover:bg-blue-500/10 transition-all duration-300 flex ${sidebarOpen ? 'justify-start items-center space-x-3' : 'justify-center'}`}
              aria-label="Toggle theme"
              title={!sidebarOpen ? 'Alternar tema' : ''}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-yellow-400" />
              ) : (
                <Moon className="h-5 w-5 text-blue-400" />
              )}
              {sidebarOpen && <span className="text-sm text-blue-200/70">Alternar Tema</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay para mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div 
          className="border-b border-blue-500/20 px-4 py-3 flex items-center justify-between"
          style={{ 
            background: 'linear-gradient(90deg, rgba(15, 30, 55, 0.95) 0%, rgba(10, 22, 40, 0.98) 100%)',
            backdropFilter: 'blur(20px)'
          }}
        >
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-blue-200 hover:text-white hover:bg-blue-500/10 transition-colors"
              aria-label="Toggle menu"
            >
              <Menu className="h-6 w-6" />
            </button>
            <span className="lg:hidden text-base font-bold text-white">Gerencial</span>
            {isDashboard && (
              <h1 className="hidden lg:block text-2xl font-bold text-white">Dashboard Gerencial</h1>
            )}
          </div>
          
          {/* Header Actions - Canto Superior Direito (antes do perfil) */}
          {isDashboard && (
            <div className="flex items-center gap-3 mr-4">
              <button
                onClick={() => setDashboardShowFilters(!dashboardShowFilters)}
                className="flex items-center px-4 py-2 text-blue-200 hover:text-white hover:bg-blue-500/20 transition-all duration-300 rounded-lg border border-blue-500/30"
              >
                <Filter className="h-5 w-5 mr-2" />
                Filtros
              </button>
              <ExportButton onClick={handleExportDashboard} />
            </div>
          )}
          
          {/* Profile Menu - Canto Superior Direito */}
          <div className="relative z-[10002]">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-blue-500/10 transition-all duration-300 relative z-[10002] border border-blue-500/20"
            >
              <div className="relative flex-shrink-0">
                {user?.foto ? (
                  <img
                    src={user.foto}
                    alt={user?.nome || user?.username || 'Usuário'}
                    className="w-8 h-8 rounded-full object-cover border-2 border-blue-500/30"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center">
                    {isAdmin ? (
                      <Shield className="h-4 w-4 text-white" />
                    ) : (
                      <Eye className="h-4 w-4 text-white" />
                    )}
                  </div>
                )}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium text-white capitalize">
                  {user?.nome || user?.username || 'Usuário'}
                </div>
                <div className="text-xs text-blue-300/70">
                  {isAdmin ? 'ADMIN' : 'VIEWER'}
                </div>
              </div>
              <ChevronDown className={`h-4 w-4 text-blue-300 transition-transform duration-300 ${profileMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu - Renderizado via Portal para garantir que fique acima de tudo */}
            {profileMenuOpen && createPortal(
              <>
                <div
                  className="fixed inset-0"
                  onClick={() => setProfileMenuOpen(false)}
                  style={{ 
                    zIndex: 99998,
                    backgroundColor: 'rgba(0, 0, 0, 0.3)'
                  }}
                />
                <div 
                  className="fixed right-4 w-56 rounded-lg shadow-2xl border border-blue-500/30 overflow-hidden"
                  style={{ 
                    top: 'calc(3rem + 8px)',
                    background: 'linear-gradient(180deg, rgba(15, 30, 55, 0.98) 0%, rgba(10, 22, 40, 0.99) 100%)',
                    zIndex: 99999
                  }}
                >
                  <Link
                    to="/perfil"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 hover:bg-blue-500/10 transition-colors cursor-pointer"
                  >
                    <UserCircle className="h-5 w-5 text-blue-400" />
                    <span className="text-sm text-white">Meu Perfil</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/gerenciar-usuarios"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center space-x-3 px-4 py-3 hover:bg-blue-500/10 transition-colors border-t border-blue-500/20 cursor-pointer"
                    >
                      <UserCog className="h-5 w-5 text-blue-400" />
                      <span className="text-sm text-white">Gerenciar Usuários</span>
                    </Link>
                  )}
                  {isAdmin && (
                    <Link
                      to="/importar-planilha"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center space-x-3 px-4 py-3 hover:bg-blue-500/10 transition-colors border-t border-blue-500/20 cursor-pointer"
                    >
                      <FileSpreadsheet className="h-5 w-5 text-blue-400" />
                      <span className="text-sm text-white">Importar Planilha</span>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-red-500/20 transition-colors border-t border-blue-500/20 text-red-400 cursor-pointer"
                  >
                    <LogOut className="h-5 w-5" />
                    <span className="text-sm">Sair</span>
                  </button>
                </div>
              </>,
              document.body
            )}
          </div>
        </div>

        <main className="flex-1 overflow-y-auto py-4 sm:py-6 lg:py-8 px-3 sm:px-4 lg:px-6 xl:px-8 relative">
          <div className="animate-fade-in">
            {/* Filtros do Dashboard (se estiver no Dashboard) */}
            {isDashboard && dashboardShowFilters && (
              <div className="mb-6">
                <Card title="Filtros de Data" glow>
                  <DateFilters
                    filters={dashboardFilters}
                    onFiltersChange={setDashboardFilters}
                  />
                </Card>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
