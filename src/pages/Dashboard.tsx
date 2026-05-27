import { Link } from 'react-router-dom';
import Card from '../components/Card';
import { 
  Fuel, 
  TrendingUp, 
  Wrench, 
  Trophy, 
  Users, 
  UserCheck, 
  Truck, 
  Route,
  ArrowRight,
  DollarSign
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { isSameMonth } from '../utils/dateUtils';

const Dashboard = () => {
  const { abastecimentos, manutencoes, veiculos, motoristas, dashboardFilters } = useApp();
  const { theme } = useTheme();
  
  // Cores adaptativas para os gráficos
  const axisColor = theme === 'dark' ? '#e2e8f0' : '#1e293b';
  const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const tooltipBg = theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)';
  const tooltipBorder = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
  const tooltipText = theme === 'dark' ? '#fff' : '#1e293b';

  const hoje = new Date();
  const mesFiltro = dashboardFilters.mes !== undefined ? dashboardFilters.mes : hoje.getMonth();
  const anoFiltro = dashboardFilters.ano !== undefined ? dashboardFilters.ano : hoje.getFullYear();
  const dataFiltro = new Date(anoFiltro, mesFiltro, dashboardFilters.dia || 1);
  
  // Variáveis para compatibilidade (mesAtual e anoAtual)
  const mesAtual = mesFiltro;
  const anoAtual = anoFiltro;
  
  // Filtrar dados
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
  
  const combustivelMes = abastecimentosFiltrados
    .filter(a => {
      const data = new Date(a.data);
      return isSameMonth(data, dataFiltro);
    })
    .reduce((acc, a) => acc + a.litros, 0);

  const gastoCombustivelMes = abastecimentosFiltrados
    .filter(a => {
      const data = new Date(a.data);
      return isSameMonth(data, dataFiltro);
    })
    .reduce((acc, a) => acc + a.valor, 0);

  const gastoManutencaoMes = manutencoesFiltradas
    .filter(m => {
      const data = new Date(m.data);
      return isSameMonth(data, dataFiltro);
    })
    .reduce((acc, m) => acc + m.valor, 0);

  // Dados comparativos mensais (últimos 6 meses)
  const dadosMensais = [];
  for (let i = 5; i >= 0; i--) {
    const dataRef = subMonths(new Date(), i);
    const mes = dataRef.getMonth();
    const ano = dataRef.getFullYear();
    
    const litros = abastecimentos
      .filter(a => {
        const data = new Date(a.data);
        return data.getMonth() === mes && data.getFullYear() === ano;
      })
      .reduce((acc, a) => acc + a.litros, 0);
    
    const gastoCombustivel = abastecimentos
      .filter(a => {
        const data = new Date(a.data);
        return data.getMonth() === mes && data.getFullYear() === ano;
      })
      .reduce((acc, a) => acc + a.valor, 0);
    
    const gastoManutencao = manutencoes
      .filter(m => {
        const data = new Date(m.data);
        return data.getMonth() === mes && data.getFullYear() === ano;
      })
      .reduce((acc, m) => acc + m.valor, 0);
    
    const qtdAbastecimentos = abastecimentos.filter(a => {
      const data = new Date(a.data);
      return data.getMonth() === mes && data.getFullYear() === ano;
    }).length;
    
    const qtdManutencoes = manutencoes.filter(m => {
      const data = new Date(m.data);
      return data.getMonth() === mes && data.getFullYear() === ano;
    }).length;

    dadosMensais.push({
      mes: format(dataRef, 'MMM', { locale: ptBR }),
      litros: parseFloat(litros.toFixed(2)),
      gastoCombustivel: parseFloat(gastoCombustivel.toFixed(2)),
      gastoManutencao: parseFloat(gastoManutencao.toFixed(2)),
      gastoTotal: parseFloat((gastoCombustivel + gastoManutencao).toFixed(2)),
      abastecimentos: qtdAbastecimentos,
      manutencoes: qtdManutencoes,
    });
  }

  // Cálculo do faturamento e líquido (exemplo - pode ser ajustado conforme necessidade)
  const faturamentoMes = 0; // TODO: Implementar cálculo real de faturamento
  const liquidoMes = faturamentoMes - gastoCombustivelMes - gastoManutencaoMes;

  const cards = [
    {
      title: 'Combustível',
      value: `R$ ${gastoCombustivelMes.toFixed(2)}`,
      icon: Fuel,
      gradient: 'from-blue-500 to-blue-600',
      glow: 'blue',
      link: '/combustivel',
    },
    {
      title: 'Manutenção',
      value: `R$ ${gastoManutencaoMes.toFixed(2)}`,
      icon: Wrench,
      gradient: 'from-orange-500 to-orange-600',
      glow: 'orange',
      link: '/manutencoes',
    },
    {
      title: 'Faturamento',
      value: `R$ ${faturamentoMes.toFixed(2)}`,
      icon: TrendingUp,
      gradient: 'from-green-500 to-green-600',
      glow: 'green',
      link: '/kpis',
    },
    {
      title: 'Líquido',
      value: `R$ ${liquidoMes.toFixed(2)}`,
      icon: DollarSign,
      gradient: liquidoMes >= 0 ? 'from-emerald-500 to-emerald-600' : 'from-red-500 to-red-600',
      glow: liquidoMes >= 0 ? 'green' : 'red',
      link: '/kpis',
    },
  ];

  const quickLinks = [
    { path: '/kpis', label: 'KPIs de Desempenho', icon: TrendingUp },
    { path: '/ranking-veiculos', label: 'Ranking de Veículos', icon: Trophy },
    { path: '/organograma', label: 'Organograma', icon: Users },
    { path: '/gerador-rota', label: 'Gerar Rota', icon: Route },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-fade-in">
      {/* Cards principais */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Link 
              key={card.title} 
              to={card.link}
              className="group block animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div 
                className="relative rounded-xl sm:rounded-2xl p-4 sm:p-6 overflow-hidden transition-all duration-500 hover:scale-105 card-hover active:scale-95 border border-blue-500/20"
                style={{
                  background: 'linear-gradient(180deg, rgba(15, 30, 55, 0.95) 0%, rgba(10, 22, 40, 0.98) 100%)'
                }}
              >
                {/* Gradiente de fundo animado */}
                <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-br from-blue-500 to-blue-600"></div>
                
                {/* Efeito de brilho */}
                <div className="absolute -inset-1 rounded-xl sm:rounded-2xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-500 -z-10 bg-gradient-to-r from-blue-500 to-blue-600"></div>
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className={`p-2 sm:p-3 rounded-lg sm:rounded-xl shadow-lg bg-gradient-to-br ${card.gradient}`}>
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                    </div>
                    <div className="text-right">
                      <div className="text-xs sm:text-sm text-blue-300/70 uppercase tracking-wider">{card.title}</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl sm:text-3xl font-bold text-white group-hover:scale-110 transition-transform duration-300">
                      {card.value}
                    </p>
                    <div className="flex items-center space-x-2">
                      <div className="h-2 w-2 rounded-full animate-pulse bg-blue-500"></div>
                      <span className="text-xs text-blue-400/60">Atualizado agora</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Gráficos Comparativos Mensais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card title="Consumo de Combustível (Últimos 6 Meses)" glow>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={dadosMensais}>
              <defs>
                <linearGradient id="colorCombustivel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis 
                dataKey="mes" 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <YAxis 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`,
                  borderRadius: '8px',
                  color: tooltipText
                }} 
              />
              <Legend 
                wrapperStyle={{ color: axisColor, fontSize: '12px' }}
                iconType="square"
              />
              <Area 
                type="monotone" 
                dataKey="litros" 
                stroke="#3b82f6" 
                fillOpacity={1} 
                fill="url(#colorCombustivel)" 
                name="Litros"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Gastos Mensais Comparativos" glow>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dadosMensais}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis 
                dataKey="mes" 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <YAxis 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`,
                  borderRadius: '8px',
                  color: tooltipText
                }} 
              />
              <Legend 
                wrapperStyle={{ color: axisColor, fontSize: '12px' }}
                iconType="square"
              />
              <Bar dataKey="gastoCombustivel" fill="#3b82f6" name="Combustível (R$)" radius={[8, 8, 0, 0]} />
              <Bar dataKey="gastoManutencao" fill="#60a5fa" name="Manutenção (R$)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Evolução de Gastos Totais" glow>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dadosMensais}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis 
                dataKey="mes" 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <YAxis 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`,
                  borderRadius: '8px',
                  color: tooltipText
                }} 
              />
              <Legend 
                wrapperStyle={{ color: axisColor, fontSize: '12px' }}
                iconType="line"
              />
              <Line 
                type="monotone" 
                dataKey="gastoTotal" 
                stroke="#2563eb" 
                strokeWidth={3}
                dot={{ fill: '#2563eb', r: 5 }}
                activeDot={{ r: 7 }}
                name="Gasto Total (R$)"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Atividades Mensais" glow>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dadosMensais}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis 
                dataKey="mes" 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <YAxis 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`,
                  borderRadius: '8px',
                  color: tooltipText
                }} 
              />
              <Legend 
                wrapperStyle={{ color: axisColor, fontSize: '12px' }}
                iconType="square"
              />
              <Legend />
              <Bar dataKey="abastecimentos" fill="#3b82f6" name="Abastecimentos" radius={[8, 8, 0, 0]} />
              <Bar dataKey="manutencoes" fill="#1d4ed8" name="Manutenções" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Cards secundários */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <Card title="Acesso Rápido" glow>
          <div className="space-y-2 sm:space-y-3">
            {quickLinks.map((link, index) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className="group flex items-center justify-between p-3 sm:p-4 rounded-lg sm:rounded-xl hover:bg-blue-500/10 transition-all duration-300 hover:scale-[1.02] active:scale-95 animate-slide-up border border-blue-500/10 hover:border-blue-500/30"
                  style={{ 
                    animationDelay: `${index * 0.1}s`,
                    background: 'rgba(15, 30, 55, 0.5)'
                  }}
                >
                  <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20 group-hover:from-blue-500/40 group-hover:to-blue-600/40 transition-all duration-300 flex-shrink-0">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
                    </div>
                    <span className="text-sm sm:text-base text-white font-medium group-hover:text-blue-300 transition-colors truncate">{link.label}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400/50 group-hover:text-blue-400 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0 ml-2" />
                </Link>
              );
            })}
          </div>
        </Card>

        <Card title="Resumo do Mês" glow>
          <div className="space-y-3 sm:space-y-4">
            <div 
              className="flex justify-between items-center p-3 rounded-lg hover:bg-blue-500/10 transition-all duration-300 border border-blue-500/10"
              style={{ background: 'rgba(15, 30, 55, 0.5)' }}
            >
              <span className="text-sm sm:text-base text-blue-200/70">Abastecimentos realizados</span>
              <span className="text-xl sm:text-2xl font-bold text-blue-400">
                {abastecimentosFiltrados
                  .filter(a => {
                    const data = new Date(a.data);
                    return isSameMonth(data, dataFiltro);
                  }).length}
              </span>
            </div>
            <div 
              className="flex justify-between items-center p-3 rounded-lg hover:bg-blue-500/10 transition-all duration-300 border border-blue-500/10"
              style={{ background: 'rgba(15, 30, 55, 0.5)' }}
            >
              <span className="text-sm sm:text-base text-blue-200/70">Manutenções realizadas</span>
              <span className="text-xl sm:text-2xl font-bold text-blue-400">
                {manutencoesFiltradas
                  .filter(m => {
                    const data = new Date(m.data);
                    return isSameMonth(data, dataFiltro);
                  }).length}
              </span>
            </div>
            <div 
              className="flex justify-between items-center p-3 rounded-lg hover:bg-blue-500/10 transition-all duration-300 border border-amber-500/30"
              style={{ background: 'rgba(15, 30, 55, 0.5)' }}
            >
              <span className="text-sm sm:text-base text-blue-200/70">Veículos em manutenção</span>
              <span className="text-xl sm:text-2xl font-bold text-amber-400">
                {veiculos.filter(v => v.status === 'manutencao').length}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

