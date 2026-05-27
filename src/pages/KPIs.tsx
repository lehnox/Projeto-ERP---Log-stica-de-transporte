import { useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import DateFilters from '../components/DateFilters';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { calcularKML, calcularGastoCombustivel } from '../utils/calculations';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Plus, FileSpreadsheet, Filter } from 'lucide-react';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';

const KPIs = () => {
  const { veiculos, abastecimentos } = useApp();
  const { canEdit } = useAuth();
  const { theme } = useTheme();
  const [showForm, setShowForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<{
    mes?: number;
    ano?: number;
    dia?: number;
  }>({});
  const [veiculoFilter, setVeiculoFilter] = useState<string | undefined>(undefined);
  
  // Cores adaptativas para os gráficos
  const axisColor = theme === 'dark' ? '#e2e8f0' : '#1e293b';
  const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const tooltipBg = theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)';
  const tooltipBorder = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
  const tooltipText = theme === 'dark' ? '#fff' : '#1e293b';

  // Filtrar veículos se necessário
  const veiculosFiltrados = veiculoFilter 
    ? veiculos.filter(v => v.id === veiculoFilter)
    : veiculos;

  const kpis = veiculosFiltrados.map(veiculo => {
    const kml = calcularKML(abastecimentos, veiculo.id, filters);
    const gasto = calcularGastoCombustivel(abastecimentos, veiculo.id, filters);
    
    return {
      veiculo: `${veiculo.modelo} - ${veiculo.placa}`,
      kmLDiario: parseFloat(kml.diario.toFixed(2)),
      kmLSemanal: parseFloat(kml.semanal.toFixed(2)),
      kmLMensal: parseFloat(kml.mensal.toFixed(2)),
      gastoDiario: parseFloat(gasto.diario.toFixed(2)),
      gastoSemanal: parseFloat(gasto.semanal.toFixed(2)),
      gastoMensal: parseFloat(gasto.mensal.toFixed(2)),
    };
  });

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Veículo', key: 'veiculo', width: 30 },
      { header: 'KM/L Diário', key: 'kmLDiario', width: 15 },
      { header: 'KM/L Semanal', key: 'kmLSemanal', width: 15 },
      { header: 'KM/L Mensal', key: 'kmLMensal', width: 15 },
      { header: 'Gasto Diário (R$)', key: 'gastoDiario', width: 18 },
      { header: 'Gasto Semanal (R$)', key: 'gastoSemanal', width: 18 },
      { header: 'Gasto Mensal (R$)', key: 'gastoMensal', width: 18 },
    ];

    exportToExcel([{ name: 'KPIs', data: kpis, columns }], 'KPIs_Desempenho');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">KPIs de Desempenho</h1>
          <p className="mt-2 text-sm text-secondary">
            Gasto diário, semanal e mensal (KM/L) por veículo
          </p>
        </div>
        <div className="flex gap-3">
          <ExportButton onClick={handleExport} />
          {canEdit() && (
            <>
              <Link
                to="/importar-planilha"
                className="flex items-center px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <FileSpreadsheet className="h-5 w-5 mr-2" />
                Importar Planilha
              </Link>
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <Plus className="h-5 w-5 mr-2" />
                Adicionar KPI
              </button>
            </>
          )}
        </div>
      </div>

      {showForm && canEdit() && (
        <Card title="Adicionar Informações de KPI">
          <div className="space-y-4">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <p className="text-sm text-secondary mb-2">
                <strong>Como adicionar KPIs:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-secondary ml-2">
                <li>Registre abastecimentos na página de Combustível</li>
                <li>Os KPIs são calculados automaticamente com base nos abastecimentos</li>
                <li>Ou importe uma planilha Excel com dados de abastecimentos</li>
              </ul>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowForm(false)}
                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300"
              >
                Entendi
              </button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6">
        {kpis.map((kpi) => (
          <Card key={kpi.veiculo} title={kpi.veiculo}>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary">KM/L Diário</span>
                    <TrendingUp className="h-5 w-5 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold text-primary">{kpi.kmLDiario}</p>
                  <p className="text-xs text-muted mt-1">Gasto: R$ {kpi.gastoDiario}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary">KM/L Semanal</span>
                    <TrendingUp className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold text-primary">{kpi.kmLSemanal}</p>
                  <p className="text-xs text-muted mt-1">Gasto: R$ {kpi.gastoSemanal}</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary">KM/L Mensal</span>
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold text-primary">{kpi.kmLMensal}</p>
                  <p className="text-xs text-muted mt-1">Gasto: R$ {kpi.gastoMensal}</p>
                </div>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[
                    { periodo: 'Diário', kml: kpi.kmLDiario, gasto: kpi.gastoDiario },
                    { periodo: 'Semanal', kml: kpi.kmLSemanal, gasto: kpi.gastoSemanal },
                    { periodo: 'Mensal', kml: kpi.kmLMensal, gasto: kpi.gastoMensal },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis 
                      dataKey="periodo" 
                      stroke={axisColor}
                      tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
                    />
                    <YAxis 
                      yAxisId="left" 
                      stroke={axisColor}
                      tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
                    />
                    <YAxis 
                      yAxisId="right" 
                      orientation="right"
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
                    <Line yAxisId="left" type="monotone" dataKey="kml" stroke="#3b82f6" name="KM/L" />
                    <Line yAxisId="right" type="monotone" dataKey="gasto" stroke="#10b981" name="Gasto (R$)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {kpis.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-secondary">Nenhum dado de KPI disponível</p>
            <p className="text-sm text-muted mt-2">
              Registre abastecimentos para ver os KPIs
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default KPIs;

