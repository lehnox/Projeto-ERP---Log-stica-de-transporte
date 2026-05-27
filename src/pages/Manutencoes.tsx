import { useState } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Wrench, Plus, Edit2, Trash2, X, Calendar, Truck, User, DollarSign, Settings } from 'lucide-react';
import { calcularGastoManutencao } from '../utils/calculations';
import { exportMultipleSheets, ExportColumn } from '../utils/exportExcel';
import { pecasPorTipo, tiposManutencao, getLabelTipo, tiposServico, getLabelServico } from '../utils/pecasManutencao';
import { Manutencao } from '../types';

const Manutencoes = () => {
  const { manutencoes, veiculos, motoristas, addManutencao, setManutencoes } = useApp();
  const { canEdit } = useAuth();
  const { theme } = useTheme();
  
  const axisColor = theme === 'dark' ? '#e2e8f0' : '#1e293b';
  const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const tooltipBg = theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)';
  const tooltipBorder = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
  const tooltipText = theme === 'dark' ? '#fff' : '#1e293b';

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'lista' | 'kpi'>('lista');
  const [formData, setFormData] = useState({
    veiculoId: '',
    motoristaId: '',
    data: format(new Date(), 'yyyy-MM-dd'),
    tipo: 'motor-performance' as 'motor-performance' | 'eletrico-injecao' | 'transmissao-carga' | 'freios' | 'suspensao-direcao' | 'arrefecimento-climatizacao' | 'pneus-exterior' | 'interior-acabamento' | 'outros',
    servico: 'servico-mecanico' as 'servico-mecanico' | 'servico-estetica' | 'lava-jato' | 'revisao-preventiva' | 'revisao-preditiva' | 'revisao-corretiva' | 'sinistro' | 'roubo' | 'guincho' | 'apreensao' | 'servico-eletrica' | 'servico-motor',
    peca: '',
    pecaOutros: '',
    descricao: '',
    valor: '',
    kmVeiculo: '',
  });

  const gastoTotal = calcularGastoManutencao(manutencoes);
  const gastoPorTipo = manutencoes.reduce((acc, m) => {
    acc[m.tipo] = (acc[m.tipo] || 0) + m.valor;
    return acc;
  }, {} as Record<string, number>);

  const gastoPorVeiculo = veiculos.map(v => ({
    veiculo: `${v.modelo}`,
    placa: v.placa,
    gasto: calcularGastoManutencao(manutencoes, v.id),
  }));

  const dadosGraficoTipo = Object.entries(gastoPorTipo).map(([tipo, valor]) => ({
    name: getLabelTipo(tipo),
    value: parseFloat(valor.toFixed(2)),
  }));

  const COLORS = ['#06b6d4', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981', '#ec4899'];

  const resetForm = () => {
    setFormData({
      veiculoId: '',
      motoristaId: '',
      data: format(new Date(), 'yyyy-MM-dd'),
      tipo: 'motor-performance',
      servico: 'servico-mecanico',
      peca: '',
      pecaOutros: '',
      descricao: '',
      valor: '',
      kmVeiculo: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      // Editar manutenção existente
      setManutencoes(manutencoes.map(m => 
        m.id === editingId 
          ? {
              ...m,
              veiculoId: formData.veiculoId,
              motoristaId: formData.motoristaId,
              data: new Date(formData.data),
              tipo: formData.tipo,
              servico: formData.servico,
              descricao: formData.descricao,
              peca: formData.tipo === 'outros' ? formData.pecaOutros : formData.peca,
              pecaOutros: formData.tipo === 'outros' ? formData.pecaOutros : undefined,
              valor: parseFloat(formData.valor),
              kmVeiculo: parseFloat(formData.kmVeiculo),
            }
          : m
      ));
    } else {
      // Nova manutenção
      const novaManutencao = {
        id: Date.now().toString(),
        veiculoId: formData.veiculoId,
        motoristaId: formData.motoristaId,
        data: new Date(formData.data),
        tipo: formData.tipo,
        servico: formData.servico,
        descricao: formData.descricao,
        peca: formData.tipo === 'outros' ? formData.pecaOutros : formData.peca,
        pecaOutros: formData.tipo === 'outros' ? formData.pecaOutros : undefined,
        valor: parseFloat(formData.valor),
        kmVeiculo: parseFloat(formData.kmVeiculo),
      };
      addManutencao(novaManutencao);
    }
    
    resetForm();
  };

  const handleEdit = (manutencao: Manutencao) => {
    setFormData({
      veiculoId: manutencao.veiculoId,
      motoristaId: manutencao.motoristaId,
      data: format(new Date(manutencao.data), 'yyyy-MM-dd'),
      tipo: manutencao.tipo as any,
      servico: manutencao.servico as any || 'servico-mecanico',
      peca: manutencao.peca || '',
      pecaOutros: manutencao.pecaOutros || '',
      descricao: manutencao.descricao,
      valor: manutencao.valor.toString(),
      kmVeiculo: manutencao.kmVeiculo.toString(),
    });
    setEditingId(manutencao.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta manutenção?')) {
      setManutencoes(manutencoes.filter(m => m.id !== id));
    }
  };

  const handleExport = () => {
    const manutencoesCols: ExportColumn[] = [
      { header: 'Data', key: 'data', width: 12 },
      { header: 'Veículo', key: 'veiculo', width: 25 },
      { header: 'Placa', key: 'placa', width: 12 },
      { header: 'Motorista', key: 'motorista', width: 20 },
      { header: 'Tipo', key: 'tipo', width: 20 },
      { header: 'Serviço', key: 'servico', width: 18 },
      { header: 'Peça/Serviço', key: 'peca', width: 30 },
      { header: 'Descrição', key: 'descricao', width: 30 },
      { header: 'Valor (R$)', key: 'valor', width: 12 },
      { header: 'KM Veículo', key: 'kmVeiculo', width: 12 },
    ];

    const manutencoesData = manutencoes
      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
      .map(m => {
        const veiculo = veiculos.find(v => v.id === m.veiculoId);
        const motorista = motoristas.find(mot => mot.id === m.motoristaId);
        return {
          data: format(new Date(m.data), 'dd/MM/yyyy', { locale: ptBR }),
          veiculo: veiculo?.modelo || 'N/A',
          placa: veiculo?.placa || 'N/A',
          motorista: motorista?.nome || 'N/A',
          tipo: getLabelTipo(m.tipo),
          servico: m.servico ? getLabelServico(m.servico) : 'N/A',
          peca: m.peca || m.pecaOutros || 'N/A',
          descricao: m.descricao,
          valor: m.valor,
          kmVeiculo: m.kmVeiculo,
        };
      });

    exportMultipleSheets([
      { name: 'Manutenções', data: manutencoesData, columns: manutencoesCols },
    ], 'Manutencoes');
  };

  // Contadores
  const totalManutencoes = manutencoes.length;
  const manutencoesMes = manutencoes.filter(m => {
    const data = new Date(m.data);
    const hoje = new Date();
    return data.getMonth() === hoje.getMonth() && data.getFullYear() === hoje.getFullYear();
  }).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <Wrench className="h-8 w-8 mr-3 text-orange-400" />
            Manutenções
          </h1>
          <p className="mt-2 text-sm text-blue-300/70">
            Controle e acompanhamento de manutenções da frota
          </p>
        </div>
        <div className="flex gap-3">
          <ExportButton onClick={handleExport} />
          {canEdit() && (
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nova Manutenção
            </button>
          )}
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-dark rounded-xl p-5 border border-orange-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-orange-500/20">
              <DollarSign className="h-6 w-6 text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Gasto Total</p>
              <p className="text-2xl font-bold text-white">R$ {gastoTotal.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-blue-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-blue-500/20">
              <Settings className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Total Manutenções</p>
              <p className="text-2xl font-bold text-white">{totalManutencoes}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-cyan-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-cyan-500/20">
              <Calendar className="h-6 w-6 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Este Mês</p>
              <p className="text-2xl font-bold text-white">{manutencoesMes}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-purple-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-purple-500/20">
              <Truck className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Veículos</p>
              <p className="text-2xl font-bold text-white">{veiculos.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Formulário */}
      {showForm && canEdit() && (
        <Card title={editingId ? "Editar Manutenção" : "Nova Manutenção"} glow>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                    <option key={v.id} value={v.id}>{v.modelo} - {v.placa}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Motorista</label>
                <select
                  required
                  value={formData.motoristaId}
                  onChange={(e) => setFormData({ ...formData, motoristaId: e.target.value })}
                  className="form-select"
                >
                  <option value="">Selecione um motorista</option>
                  {motoristas.map((m) => (
                    <option key={m.id} value={m.id}>{m.nome}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Data</label>
                <input
                  type="date"
                  required
                  value={formData.data}
                  onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Tipo de Manutenção</label>
                <select
                  required
                  value={formData.tipo}
                  onChange={(e) => {
                    const novoTipo = e.target.value as typeof formData.tipo;
                    setFormData({ ...formData, tipo: novoTipo, peca: '', pecaOutros: '' });
                  }}
                  className="form-select"
                >
                  {tiposManutencao.map(tipo => (
                    <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                  ))}
                </select>
              </div>
              {formData.tipo !== 'outros' && pecasPorTipo[formData.tipo] && (
                <div>
                  <label className="form-label">Peça/Serviço</label>
                  <select
                    required
                    value={formData.peca}
                    onChange={(e) => setFormData({ ...formData, peca: e.target.value })}
                    className="form-select"
                  >
                    <option value="">Selecione a peça</option>
                    {pecasPorTipo[formData.tipo].map((peca, index) => (
                      <option key={index} value={peca}>{peca}</option>
                    ))}
                  </select>
                </div>
              )}
              {formData.tipo === 'outros' && (
                <div>
                  <label className="form-label">Peça/Serviço (Descreva)</label>
                  <input
                    type="text"
                    required
                    value={formData.pecaOutros}
                    onChange={(e) => setFormData({ ...formData, pecaOutros: e.target.value })}
                    className="form-input"
                    placeholder="Descreva a peça ou serviço"
                  />
                </div>
              )}
              <div>
                <label className="form-label">Serviço</label>
                <select
                  required
                  value={formData.servico}
                  onChange={(e) => setFormData({ ...formData, servico: e.target.value as typeof formData.servico })}
                  className="form-select"
                >
                  {tiposServico.map(servico => (
                    <option key={servico.value} value={servico.value}>{servico.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.valor}
                  onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="form-label">KM do Veículo</label>
                <input
                  type="number"
                  required
                  value={formData.kmVeiculo}
                  onChange={(e) => setFormData({ ...formData, kmVeiculo: e.target.value })}
                  className="form-input"
                  placeholder="0"
                />
              </div>
              <div className="md:col-span-2 lg:col-span-3">
                <label className="form-label">Descrição</label>
                <textarea
                  required
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  rows={3}
                  className="form-textarea"
                  placeholder="Descreva a manutenção realizada..."
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 border border-white/30 rounded-lg text-blue-200 hover:bg-white/10 transition-all duration-300 flex items-center"
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg flex items-center"
              >
                {editingId ? <Edit2 className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                {editingId ? 'Salvar Alterações' : 'Registrar'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('lista')}
          className={`px-4 py-2 rounded-lg transition-all duration-300 ${
            activeTab === 'lista'
              ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
              : 'text-blue-300 hover:text-white hover:bg-blue-500/20 border border-blue-500/30'
          }`}
        >
          Lista de Manutenções
        </button>
        <button
          onClick={() => setActiveTab('kpi')}
          className={`px-4 py-2 rounded-lg transition-all duration-300 ${
            activeTab === 'kpi'
              ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
              : 'text-blue-300 hover:text-white hover:bg-blue-500/20 border border-blue-500/30'
          }`}
        >
          KPIs e Gráficos
        </button>
      </div>

      {/* Lista de Manutenções - Cards */}
      {activeTab === 'lista' && (
        <div className="space-y-4">
          {manutencoes.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <Wrench className="h-16 w-16 text-blue-400/30 mx-auto mb-4" />
                <p className="text-blue-300/70 text-lg">Nenhuma manutenção registrada</p>
                <p className="text-blue-300/50 text-sm mt-2">Clique em "Nova Manutenção" para começar</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {manutencoes
                .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
                .map((m) => {
                  const veiculo = veiculos.find(v => v.id === m.veiculoId);
                  const motorista = motoristas.find(mot => mot.id === m.motoristaId);
                  return (
                    <div
                      key={m.id}
                      className="glass-dark rounded-xl p-5 border border-white/10 hover:border-orange-500/30 transition-all duration-300"
                    >
                      {/* Header do Card */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-orange-500/20">
                            <Wrench className="h-5 w-5 text-orange-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-white">{veiculo?.modelo || 'N/A'}</p>
                            <p className="text-xs text-blue-300/70">{veiculo?.placa || ''}</p>
                          </div>
                        </div>
                        {canEdit() && (
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleEdit(m)}
                              className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-400 transition-colors"
                              title="Editar"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(m.id)}
                              className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
                              title="Excluir"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-blue-400/70" />
                          <span className="text-blue-300/70">{format(new Date(m.data), 'dd/MM/yyyy', { locale: ptBR })}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4 text-blue-400/70" />
                          <span className="text-blue-300/70">{motorista?.nome || 'N/A'}</span>
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500/20 text-blue-300">
                          {getLabelTipo(m.tipo)}
                        </span>
                        {m.servico && (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-500/20 text-purple-300">
                            {getLabelServico(m.servico)}
                          </span>
                        )}
                      </div>

                      {/* Peça/Descrição */}
                      {(m.peca || m.pecaOutros) && (
                        <p className="text-sm text-cyan-300 mb-2">
                          <span className="text-blue-300/50">Peça:</span> {m.peca || m.pecaOutros}
                        </p>
                      )}
                      <p className="text-sm text-blue-200/80 line-clamp-2 mb-4">{m.descricao}</p>

                      {/* Footer */}
                      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-blue-300/50">KM</p>
                          <p className="text-sm font-medium text-white">{m.kmVeiculo.toLocaleString('pt-BR')}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-blue-300/50">Valor</p>
                          <p className="text-lg font-bold text-orange-400">R$ {m.valor.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* KPIs */}
      {activeTab === 'kpi' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Gasto por Tipo" glow>
            {dadosGraficoTipo.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dadosGraficoTipo}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    style={{ fontSize: '11px', fill: axisColor, fontWeight: 500 }}
                  >
                    {dadosGraficoTipo.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      border: `1px solid ${tooltipBorder}`,
                      borderRadius: '8px',
                      color: tooltipText
                    }}
                    formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Valor']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-blue-300/50">
                Sem dados para exibir
              </div>
            )}
          </Card>

          <Card title="Gasto por Veículo" glow>
            {gastoPorVeiculo.filter(g => g.gasto > 0).length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={gastoPorVeiculo.filter(g => g.gasto > 0)}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="veiculo"
                    stroke={axisColor}
                    tick={{ fill: axisColor, fontSize: 11, fontWeight: 500 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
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
                    formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Gasto']}
                  />
                  <Bar dataKey="gasto" fill="#f97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-blue-300/50">
                Sem dados para exibir
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default Manutencoes;
