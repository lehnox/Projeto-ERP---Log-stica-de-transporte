import { useState } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Fuel, Plus, Edit, Trash2, Calendar, Filter, X } from 'lucide-react';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';
import { createDateFromString, isSameMonth } from '../utils/dateUtils';
import { Abastecimento } from '../types';

const Combustivel = () => {
  const { abastecimentos, veiculos, addAbastecimento, updateAbastecimento, deleteAbastecimento } = useApp();
  const { canEdit } = useAuth();
  const { theme } = useTheme();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<{
    mes?: number;
    ano?: number;
    dia?: number;
    veiculoId?: string;
  }>({});
  
  const [formData, setFormData] = useState({
    veiculoId: '',
    data: format(new Date(), 'yyyy-MM-dd'),
    litros: '',
    valor: '',
    kmAtual: '',
    posto: '',
  });

  // Cores adaptativas para os gráficos
  const axisColor = theme === 'dark' ? '#e2e8f0' : '#1e293b';
  const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const tooltipBg = theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)';
  const tooltipBorder = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
  const tooltipText = theme === 'dark' ? '#fff' : '#1e293b';

  // Filtrar abastecimentos
  const abastecimentosFiltrados = abastecimentos.filter(a => {
    const dataAbast = new Date(a.data);
    
    if (filters.ano !== undefined && dataAbast.getFullYear() !== filters.ano) return false;
    if (filters.mes !== undefined && dataAbast.getMonth() !== filters.mes) return false;
    if (filters.dia !== undefined && dataAbast.getDate() !== filters.dia) return false;
    if (filters.veiculoId && a.veiculoId !== filters.veiculoId) return false;
    
    return true;
  });

  // Calcular totais com base nos filtros
  const hoje = new Date();
  const mesFiltro = filters.mes !== undefined ? filters.mes : hoje.getMonth();
  const anoFiltro = filters.ano !== undefined ? filters.ano : hoje.getFullYear();

  const combustivelMes = abastecimentosFiltrados
    .filter(a => {
      const data = new Date(a.data);
      return isSameMonth(data, new Date(anoFiltro, mesFiltro, 1));
    })
    .reduce((acc, a) => acc + a.litros, 0);

  const gastoMes = abastecimentosFiltrados
    .filter(a => {
      const data = new Date(a.data);
      return isSameMonth(data, new Date(anoFiltro, mesFiltro, 1));
    })
    .reduce((acc, a) => acc + a.valor, 0);

  // Dados para gráfico mensal (últimos 6 meses ou baseado no filtro)
  const meses = [];
  const anoInicio = filters.ano || hoje.getFullYear();
  const mesInicio = filters.mes !== undefined ? filters.mes : hoje.getMonth();
  
  for (let i = 5; i >= 0; i--) {
    const dataRef = new Date(anoInicio, mesInicio - i, 1);
    const mes = dataRef.getMonth();
    const ano = dataRef.getFullYear();
    
    const litros = abastecimentos
      .filter(a => {
        const data = new Date(a.data);
        return data.getMonth() === mes && data.getFullYear() === ano;
      })
      .reduce((acc, a) => acc + a.litros, 0);

    const valor = abastecimentos
      .filter(a => {
        const data = new Date(a.data);
        return data.getMonth() === mes && data.getFullYear() === ano;
      })
      .reduce((acc, a) => acc + a.valor, 0);

    meses.push({
      mes: format(dataRef, 'MMM', { locale: ptBR }),
      litros: parseFloat(litros.toFixed(2)),
      valor: parseFloat(valor.toFixed(2)),
    });
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Usar createDateFromString para evitar problemas de timezone
    const dataAbastecimento = createDateFromString(formData.data);
    
    const novoAbastecimento: Abastecimento = {
      id: editingId || Date.now().toString(),
      veiculoId: formData.veiculoId,
      data: dataAbastecimento,
      litros: parseFloat(formData.litros),
      valor: parseFloat(formData.valor),
      kmAtual: parseFloat(formData.kmAtual), // KM do abastecimento
      posto: formData.posto,
    };

    if (editingId) {
      updateAbastecimento(editingId, novoAbastecimento);
    } else {
      addAbastecimento(novoAbastecimento);
    }

    setFormData({
      veiculoId: '',
      data: format(new Date(), 'yyyy-MM-dd'),
      litros: '',
      valor: '',
      kmAtual: '',
      posto: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (abastecimento: Abastecimento) => {
    setEditingId(abastecimento.id);
    setFormData({
      veiculoId: abastecimento.veiculoId,
      data: format(new Date(abastecimento.data), 'yyyy-MM-dd'),
      litros: abastecimento.litros.toString(),
      valor: abastecimento.valor.toString(),
      kmAtual: abastecimento.kmAtual.toString(),
      posto: abastecimento.posto,
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este abastecimento?')) {
      deleteAbastecimento(id);
    }
  };

  const handleCancel = () => {
    setFormData({
      veiculoId: '',
      data: format(new Date(), 'yyyy-MM-dd'),
      litros: '',
      valor: '',
      kmAtual: '',
      posto: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const clearFilters = () => {
    setFilters({});
  };

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Data', key: 'data', width: 12 },
      { header: 'Veículo', key: 'veiculo', width: 25 },
      { header: 'Placa', key: 'placa', width: 12 },
      { header: 'Litros', key: 'litros', width: 10 },
      { header: 'Valor (R$)', key: 'valor', width: 12 },
      { header: 'KM do Abastecimento', key: 'kmAtual', width: 18 },
      { header: 'Posto', key: 'posto', width: 20 },
      { header: 'Preço por Litro', key: 'precoLitro', width: 15 },
    ];

    const data = abastecimentosFiltrados
      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
      .map(a => {
        const veiculo = veiculos.find(v => v.id === a.veiculoId);
        return {
          data: format(new Date(a.data), 'dd/MM/yyyy', { locale: ptBR }),
          veiculo: veiculo?.modelo || 'N/A',
          placa: veiculo?.placa || 'N/A',
          litros: a.litros,
          valor: a.valor,
          kmAtual: a.kmAtual,
          posto: a.posto,
          precoLitro: (a.valor / a.litros).toFixed(2),
        };
      });

    exportToExcel([{ name: 'Abastecimentos', data, columns }], 'Abastecimentos');
  };

  // Gerar opções de anos, meses e dias
  const anos = Array.from({ length: 5 }, (_, i) => hoje.getFullYear() - 2 + i);
  const mesesOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i,
    label: format(new Date(2024, i, 1), 'MMMM', { locale: ptBR }),
  }));
  const dias = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Combustível Disponibilizado</h1>
          <p className="mt-2 text-sm text-secondary">
            Acompanhamento de abastecimentos e consumo
          </p>
        </div>
        <div className="flex gap-3">
          <ExportButton onClick={handleExport} />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-4 py-2 glass text-secondary hover:text-primary hover:bg-white/10 transition-all duration-300 rounded-lg"
          >
            <Filter className="h-5 w-5 mr-2" />
            Filtros
          </button>
          {canEdit() && (
            <button
              onClick={() => {
                handleCancel();
                setShowForm(!showForm);
              }}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <Plus className="h-5 w-5 mr-2" />
              Novo Abastecimento
            </button>
          )}
        </div>
      </div>

      {/* Filtros */}
      {showFilters && (
        <Card title="Filtros" glow>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="form-label flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Ano
              </label>
              <select
                value={filters.ano || ''}
                onChange={(e) => setFilters({ ...filters, ano: e.target.value ? parseInt(e.target.value) : undefined })}
                className="form-select"
              >
                <option value="">Todos os anos</option>
                {anos.map(ano => (
                  <option key={ano} value={ano}>{ano}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Mês</label>
              <select
                value={filters.mes !== undefined ? filters.mes : ''}
                onChange={(e) => setFilters({ ...filters, mes: e.target.value ? parseInt(e.target.value) : undefined })}
                className="form-select"
              >
                <option value="">Todos os meses</option>
                {mesesOptions.map(mes => (
                  <option key={mes.value} value={mes.value}>{mes.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Dia</label>
              <select
                value={filters.dia || ''}
                onChange={(e) => setFilters({ ...filters, dia: e.target.value ? parseInt(e.target.value) : undefined })}
                className="form-select"
              >
                <option value="">Todos os dias</option>
                {dias.map(dia => (
                  <option key={dia} value={dia}>{dia}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Veículo</label>
              <select
                value={filters.veiculoId || ''}
                onChange={(e) => setFilters({ ...filters, veiculoId: e.target.value || undefined })}
                className="form-select"
              >
                <option value="">Todos os veículos</option>
                {veiculos.map(v => (
                  <option key={v.id} value={v.id}>{v.modelo} - {v.placa}</option>
                ))}
              </select>
            </div>
          </div>
          {(filters.ano !== undefined || filters.mes !== undefined || filters.dia !== undefined || filters.veiculoId) && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={clearFilters}
                className="flex items-center px-4 py-2 text-sm text-secondary hover:text-primary transition-colors"
              >
                <X className="h-4 w-4 mr-2" />
                Limpar Filtros
              </button>
            </div>
          )}
        </Card>
      )}

      {showForm && canEdit() && (
        <Card title={editingId ? "Editar Abastecimento" : "Registrar Abastecimento"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-4">
              <p className="text-sm text-secondary">
                <strong>Importante:</strong> O campo "KM do Abastecimento" deve conter a quilometragem do veículo no momento do abastecimento. 
                Este valor será usado para calcular o consumo (KM/L) do veículo.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Veículo</label>
                <select
                  required
                  value={formData.veiculoId}
                  onChange={(e) => setFormData({ ...formData, veiculoId: e.target.value })}
                  className="form-select"
                >
                  <option value="">Selecione um veículo</option>
                  {veiculos.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.modelo} - {v.placa}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Data do Abastecimento</label>
                <input
                  type="date"
                  required
                  value={formData.data}
                  onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Litros Abastecidos</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.litros}
                  onChange={(e) => setFormData({ ...formData, litros: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="form-label">Valor Total (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.valor}
                  onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="form-label">
                  KM do Abastecimento <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.kmAtual}
                  onChange={(e) => setFormData({ ...formData, kmAtual: e.target.value })}
                  className="form-input"
                  placeholder="Quilometragem no momento do abastecimento"
                />
                <p className="text-xs text-muted mt-1">Quilometragem do veículo no momento do abastecimento</p>
              </div>
              <div>
                <label className="form-label">Posto</label>
                <input
                  type="text"
                  required
                  value={formData.posto}
                  onChange={(e) => setFormData({ ...formData, posto: e.target.value })}
                  className="form-input"
                  placeholder="Nome do posto"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2.5 border border-white/30 rounded-lg text-secondary hover:bg-white/10 hover:border-white/50 transition-all duration-300 flex items-center"
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center"
              >
                {editingId ? (
                  <>
                    <Edit className="h-4 w-4 mr-2" />
                    Salvar Alterações
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Salvar
                  </>
                )}
              </button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Combustível do Mês" glow>
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <Fuel className="h-12 w-12 text-cyan-400 mx-auto mb-2" />
              <p className="text-3xl font-bold text-primary">{combustivelMes.toFixed(2)} L</p>
              <p className="text-sm text-secondary mt-1">
                Gasto: R$ {gastoMes.toFixed(2)}
              </p>
              {(filters.mes !== undefined || filters.ano !== undefined) && (
                <p className="text-xs text-muted mt-1">
                  {format(new Date(anoFiltro, mesFiltro, 1), 'MMMM yyyy', { locale: ptBR })}
                </p>
              )}
            </div>
          </div>
        </Card>

        <Card title="Média de Preço por Litro" glow>
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">
                R$ {combustivelMes > 0 ? (gastoMes / combustivelMes).toFixed(2) : '0.00'}
              </p>
              <p className="text-sm text-secondary mt-1">Preço médio</p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Consumo Mensal (Últimos 6 Meses)" glow>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={meses}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis 
              dataKey="mes" 
              stroke={axisColor}
              tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
            />
            <YAxis 
              yAxisId="left" 
              orientation="left"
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
              iconType="square"
            />
            <Bar yAxisId="left" dataKey="litros" fill="#3b82f6" name="Litros" radius={[8, 8, 0, 0]} />
            <Bar yAxisId="right" dataKey="valor" fill="#10b981" name="Valor (R$)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card title="Histórico de Abastecimentos" glow>
        {abastecimentosFiltrados.length === 0 ? (
          <div className="text-center py-12">
            <Fuel className="h-12 w-12 text-muted mx-auto mb-4" />
            <p className="text-secondary">Nenhum abastecimento encontrado</p>
            {(filters.mes !== undefined || filters.ano !== undefined || filters.dia !== undefined || filters.veiculoId) && (
              <button
                onClick={clearFilters}
                className="mt-4 text-sm text-cyan-400 hover:text-cyan-300"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 dark:divide-white/20">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                    Veículo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                    Litros
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                    Valor (R$)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                    KM do Abastecimento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                    Posto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                    Preço/L
                  </th>
                  {canEdit() && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted uppercase tracking-wider">
                      Ações
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="table-row divide-y divide-white/10 dark:divide-white/20">
                {abastecimentosFiltrados
                  .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
                  .map((abastecimento) => {
                    const veiculo = veiculos.find(v => v.id === abastecimento.veiculoId);
                    return (
                      <tr key={abastecimento.id} className="table-row-hover">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary">
                          {format(new Date(abastecimento.data), 'dd/MM/yyyy', { locale: ptBR })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-primary">
                            {veiculo?.modelo || 'N/A'}
                          </div>
                          <div className="text-sm text-secondary">
                            {veiculo?.placa || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-primary">
                          {abastecimento.litros.toFixed(2)} L
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-primary font-semibold">
                          R$ {abastecimento.valor.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary">
                          {abastecimento.kmAtual.toLocaleString('pt-BR')} km
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary">
                          {abastecimento.posto}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-primary">
                          R$ {(abastecimento.valor / abastecimento.litros).toFixed(2)}
                        </td>
                        {canEdit() && (
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleEdit(abastecimento)}
                                className="p-2 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-lg transition-colors"
                                title="Editar"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(abastecimento.id)}
                                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Excluir"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Combustivel;
