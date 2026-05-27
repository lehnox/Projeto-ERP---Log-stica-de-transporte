import { useState, useRef } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { calcularKML, calcularGastoCombustivel, calcularGastoManutencao, calcularCustoKML } from '../utils/calculations';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend, ComposedChart } from 'recharts';
import { Truck, Plus, CheckCircle, AlertCircle, XCircle, X, Wrench, Calendar, Edit, Trash2, Route, TrendingUp, TrendingDown, Minus, Fuel, Gauge, DollarSign, Settings } from 'lucide-react';
import { Veiculo, Manutencao } from '../types';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getLabelTipo, getLabelServico } from '../utils/pecasManutencao';
import { getVeiculoImagem } from '../utils/veiculoImagens';
import { Image as ImageIcon, Camera } from 'lucide-react';

const GerenciamentoFrota = () => {
  const { veiculos, abastecimentos, manutencoes, addVeiculo, updateVeiculo, deleteVeiculo, setAbastecimentos, setManutencoes, nomenclaturasRotas } = useApp();
  const { canEdit } = useAuth();
  const { theme } = useTheme();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedVeiculo, setSelectedVeiculo] = useState<string | null>(null);
  const [editingFotoId, setEditingFotoId] = useState<string | null>(null);
  const [previewFotoEdit, setPreviewFotoEdit] = useState<string | null>(null);
  const fileInputRefEdit = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    modelo: '',
    placa: '',
    ano: '',
    tipo: '',
    kmAtual: '',
    status: 'ativo' as 'ativo' | 'manutencao' | 'inativo',
    foto: '',
    rotaAtual: '',
    custoRota: '',
    faturamentoRota: '',
    custoMotorista: '',
  });
  const [previewFoto, setPreviewFoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cores adaptativas para os gráficos
  const axisColor = theme === 'dark' ? '#e2e8f0' : '#1e293b';
  const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const tooltipBg = theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)';
  const tooltipBorder = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
  const tooltipText = theme === 'dark' ? '#fff' : '#1e293b';

  // Função para calcular índice de lucro da rota
  const calcularIndiceRota = (custo?: number, faturamento?: number) => {
    if (custo === undefined || faturamento === undefined || custo === 0) return null;
    
    const lucro = faturamento - custo;
    const percentual = (lucro / custo) * 100;
    
    // Determinar status: lucro (verde), equilíbrio (amarelo), prejuízo (vermelho)
    let status: 'lucro' | 'equilibrio' | 'prejuizo';
    if (faturamento > custo) {
      status = 'lucro';
    } else if (faturamento === custo || Math.abs(faturamento - custo) < 0.01) {
      status = 'equilibrio';
    } else {
      status = 'prejuizo';
    }
    
    return {
      lucro,
      percentual,
      status,
    };
  };

  const veiculosComKPIs = veiculos.map(veiculo => {
    const kml = calcularKML(abastecimentos, veiculo.id);
    const gastoCombustivel = calcularGastoCombustivel(abastecimentos, veiculo.id);
    const manutencoesCount = manutencoes.filter(m => m.veiculoId === veiculo.id).length;
    const custoKML = calcularCustoKML(abastecimentos, veiculo.id);
    
    // Calcular gasto de manutenção proporcional ao dia do mês
    const hoje = new Date();
    const diasNoMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
    // diasNoMes = 28/29 para fevereiro, 30 ou 31 para os demais meses
    
    // Filtrar manutenções do mês atual
    const manutencoesMesAtual = manutencoes.filter(m => {
      const dataManut = new Date(m.data);
      return m.veiculoId === veiculo.id && 
             dataManut.getMonth() === hoje.getMonth() && 
             dataManut.getFullYear() === hoje.getFullYear();
    });
    
    // Soma das manutenções do mês dividido pelo total de dias do mês
    const gastoManutencaoTotal = manutencoesMesAtual.reduce((acc, m) => acc + m.valor, 0);
    const gastoManutencaoDiario = gastoManutencaoTotal / diasNoMes; // Dividido pelo total de dias do mês
    
    // Custo do motorista (valor cadastrado)
    const custoMotorista = veiculo.custoMotorista || 0;
    
    // Custo da Rota = Custo por KM + Custo Motorista + Manutenção (proporcional)
    const custoRotaCalculado = custoKML + custoMotorista + gastoManutencaoDiario;
    
    // Calcular índice de lucro usando o custo calculado
    const indiceRota = calcularIndiceRota(custoRotaCalculado, veiculo.faturamentoRota);

    return {
      ...veiculo,
      kml: kml.mensal,
      gastoCombustivel: gastoCombustivel.mensal,
      gastoManutencao: gastoManutencaoTotal,
      gastoManutencaoDiario,
      manutencoesCount,
      gastoTotal: custoRotaCalculado,
      indiceRota,
      custoKML,
      custoRotaCalculado,
    };
  });

  // Dados do veículo selecionado
  const veiculoSelecionado = veiculos.find(v => v.id === selectedVeiculo);
  const manutencoesVeiculo = manutencoes
    .filter(m => m.veiculoId === selectedVeiculo)
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  // Preparar dados para gráfico mensal comparativo
  const prepararDadosMensais = () => {
    if (!selectedVeiculo) return [];

    const hoje = new Date();
    const meses = [];
    
    // Últimos 6 meses
    for (let i = 5; i >= 0; i--) {
      const dataRef = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const mes = dataRef.getMonth();
      const ano = dataRef.getFullYear();
      
      const manutencoesMes = manutencoesVeiculo.filter(m => {
        const dataManut = new Date(m.data);
        return dataManut.getMonth() === mes && dataManut.getFullYear() === ano;
      });

      const quantidadeManutencoes = manutencoesMes.length;
      const valorTotal = manutencoesMes.reduce((acc, m) => acc + m.valor, 0);
      const quantidadePecas = manutencoesMes.filter(m => m.peca || m.pecaOutros).length;

      meses.push({
        mes: format(dataRef, 'MMM', { locale: ptBR }),
        manutencoes: quantidadeManutencoes,
        valor: parseFloat(valorTotal.toFixed(2)),
        pecas: quantidadePecas,
      });
    }

    return meses;
  };

  const dadosMensais = prepararDadosMensais();

  const dadosGrafico = veiculosComKPIs.map(v => ({
    veiculo: `${v.modelo.substring(0, 10)}...`,
    kml: parseFloat(v.kml.toFixed(2)),
    gasto: parseFloat(v.gastoTotal.toFixed(2)),
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      // Editar veículo existente
      updateVeiculo(editingId, {
        modelo: formData.modelo,
        placa: formData.placa,
        ano: parseInt(formData.ano),
        tipo: formData.tipo,
        kmAtual: parseFloat(formData.kmAtual),
        status: formData.status,
        foto: formData.foto || undefined,
        rotaAtual: formData.rotaAtual || undefined,
        custoRota: formData.custoRota ? parseFloat(formData.custoRota) : undefined,
        faturamentoRota: formData.faturamentoRota ? parseFloat(formData.faturamentoRota) : undefined,
        custoMotorista: formData.custoMotorista ? parseFloat(formData.custoMotorista) : undefined,
      });
    } else {
      // Adicionar novo veículo
      const novoVeiculo: Veiculo = {
        id: Date.now().toString(),
        modelo: formData.modelo,
        placa: formData.placa,
        ano: parseInt(formData.ano),
        tipo: formData.tipo,
        kmAtual: parseFloat(formData.kmAtual),
        status: formData.status,
        foto: formData.foto || undefined,
        rotaAtual: formData.rotaAtual || undefined,
        custoRota: formData.custoRota ? parseFloat(formData.custoRota) : undefined,
        faturamentoRota: formData.faturamentoRota ? parseFloat(formData.faturamentoRota) : undefined,
        custoMotorista: formData.custoMotorista ? parseFloat(formData.custoMotorista) : undefined,
      };
      addVeiculo(novoVeiculo);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setEditingId(null);
    setPreviewFoto(null);
    setFormData({
      modelo: '',
      placa: '',
      ano: '',
      tipo: '',
      kmAtual: '',
      status: 'ativo',
      foto: '',
      rotaAtual: '',
      custoRota: '',
      faturamentoRota: '',
      custoMotorista: '',
    });
  };

  const handleEdit = (veiculo: typeof veiculosComKPIs[0]) => {
    setEditingId(veiculo.id);
    setFormData({
      modelo: veiculo.modelo,
      placa: veiculo.placa,
      ano: veiculo.ano.toString(),
      tipo: veiculo.tipo,
      kmAtual: veiculo.kmAtual.toString(),
      status: veiculo.status,
      foto: veiculo.foto || '',
      rotaAtual: veiculo.rotaAtual || '',
      custoRota: veiculo.custoRota?.toString() || '',
      faturamentoRota: veiculo.faturamentoRota?.toString() || '',
      custoMotorista: veiculo.custoMotorista?.toString() || '',
    });
    setPreviewFoto(veiculo.foto || null);
    setShowForm(true);
    // Scroll para o formulário
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('A imagem deve ter no máximo 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewFoto(reader.result as string);
        setFormData(prev => ({ ...prev, foto: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditFoto = (veiculoId: string, fotoAtual?: string) => {
    setEditingFotoId(veiculoId);
    setPreviewFotoEdit(fotoAtual || null);
  };

  const handleFileChangeEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('A imagem deve ter no máximo 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewFotoEdit(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveFoto = () => {
    if (editingFotoId && previewFotoEdit) {
      updateVeiculo(editingFotoId, { foto: previewFotoEdit });
    } else if (editingFotoId && !previewFotoEdit) {
      // Remover foto
      updateVeiculo(editingFotoId, { foto: undefined });
    }
    setEditingFotoId(null);
    setPreviewFotoEdit(null);
  };

  const handleCancelEditFoto = () => {
    setEditingFotoId(null);
    setPreviewFotoEdit(null);
  };

  const handleDelete = (id: string, modelo: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevenir que o clique abra o modal
    if (window.confirm(`Tem certeza que deseja excluir o veículo "${modelo}"?\n\nEsta ação também removerá todos os abastecimentos e manutenções relacionados.`)) {
      deleteVeiculo(id);
      // Também remover abastecimentos e manutenções relacionados
      setAbastecimentos(abastecimentos.filter(a => a.veiculoId !== id));
      setManutencoes(manutencoes.filter(m => m.veiculoId !== id));
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ativo':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'manutencao':
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      case 'inativo':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      ativo: { bg: 'bg-green-100', text: 'text-green-800', label: 'Ativo' },
      manutencao: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Manutenção' },
      inativo: { bg: 'bg-red-100', text: 'text-red-800', label: 'Inativo' },
    };
    const s = statusMap[status as keyof typeof statusMap] || statusMap.ativo;
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${s.bg} ${s.text}`}>
        {s.label}
      </span>
    );
  };

  const totalGasto = veiculosComKPIs.reduce((acc, v) => acc + v.gastoTotal, 0);
  const veiculosAtivos = veiculos.filter(v => v.status === 'ativo').length;
  const veiculosManutencao = veiculos.filter(v => v.status === 'manutencao').length;

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Veículo', key: 'veiculo', width: 25 },
      { header: 'Placa', key: 'placa', width: 12 },
      { header: 'Ano', key: 'ano', width: 8 },
      { header: 'Tipo', key: 'tipo', width: 15 },
      { header: 'KM Atual', key: 'kmAtual', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'KM/L Mensal', key: 'kml', width: 15 },
      { header: 'Gasto Combustível (R$)', key: 'gastoCombustivel', width: 20 },
      { header: 'Gasto Manutenção (R$)', key: 'gastoManutencao', width: 20 },
      { header: 'Gasto Total (R$)', key: 'gastoTotal', width: 18 },
      { header: 'Manutenções', key: 'manutencoesCount', width: 12 },
    ];

    const data = veiculosComKPIs.map(v => ({
      veiculo: v.modelo,
      placa: v.placa,
      ano: v.ano,
      tipo: v.tipo,
      kmAtual: v.kmAtual,
      status: v.status,
      kml: v.kml > 0 ? v.kml.toFixed(2) : 'N/A',
      gastoCombustivel: v.gastoCombustivel.toFixed(2),
      gastoManutencao: v.gastoManutencao.toFixed(2),
      gastoTotal: v.gastoTotal.toFixed(2),
      manutencoesCount: v.manutencoesCount,
    }));

    exportToExcel([{ name: 'Frota Completa', data, columns }], 'Gerenciamento_Frota');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Gerenciamento de Frota</h1>
          <p className="mt-2 text-sm text-secondary">
            KPIs e controle completo da frota
          </p>
        </div>
        <div className="flex gap-3">
          <ExportButton onClick={handleExport} />
          {canEdit() && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <Plus className="h-5 w-5 mr-2" />
              Novo Veículo
            </button>
          )}
        </div>
      </div>

      {showForm && canEdit() && (
        <Card title={editingId ? "Editar Veículo" : "Cadastrar Veículo"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">
                  Modelo
                </label>
                <input
                  type="text"
                  required
                  value={formData.modelo}
                  onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                  className="form-input"
                  placeholder="Ex: Mercedes-Benz Sprinter"
                />
              </div>
              <div>
                <label className="form-label">
                  Placa
                </label>
                <input
                  type="text"
                  required
                  value={formData.placa}
                  onChange={(e) => setFormData({ ...formData, placa: e.target.value.toUpperCase() })}
                  className="form-input"
                  placeholder="ABC-1234"
                />
              </div>
              <div>
                <label className="form-label">
                  Ano
                </label>
                <input
                  type="number"
                  required
                  value={formData.ano}
                  onChange={(e) => setFormData({ ...formData, ano: e.target.value })}
                  className="form-input"
                  placeholder="2024"
                />
              </div>
              <div>
                <label className="form-label">
                  Tipo
                </label>
                <input
                  type="text"
                  required
                  value={formData.tipo}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                  className="form-input"
                  placeholder="Ex: Caminhão, Van, Carro"
                />
              </div>
              <div>
                <label className="form-label">
                  KM Atual
                </label>
                <input
                  type="number"
                  required
                  value={formData.kmAtual}
                  onChange={(e) => setFormData({ ...formData, kmAtual: e.target.value })}
                  className="form-input"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="form-label">
                  Status
                </label>
                <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="form-select"
                >
                  <option value="ativo">Ativo</option>
                  <option value="manutencao">Manutenção</option>
                  <option value="inativo">Inativo</option>
                </select>
              </div>
              <div>
                <label className="form-label">
                  Rota Atual
                </label>
                <select
                  value={formData.rotaAtual}
                  onChange={(e) => setFormData({ ...formData, rotaAtual: e.target.value })}
                  className="form-select"
                >
                  <option value="">Selecione uma rota ou digite</option>
                  {nomenclaturasRotas.map((n) => (
                    <option key={n.id} value={n.nome}>
                      {n.nome} {n.descricao ? `- ${n.descricao}` : ''}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={formData.rotaAtual}
                  onChange={(e) => setFormData({ ...formData, rotaAtual: e.target.value })}
                  className="form-input mt-2"
                  placeholder="Ou digite uma rota personalizada (Ex: MCZ, Recife, Maceió)"
                />
              </div>
              <div>
                <label className="form-label">
                  Custo da Rota (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.custoRota}
                  onChange={(e) => setFormData({ ...formData, custoRota: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="form-label">
                  Faturamento da Rota (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.faturamentoRota}
                  onChange={(e) => setFormData({ ...formData, faturamentoRota: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="form-label">
                  Custo do Motorista (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.custoMotorista}
                  onChange={(e) => setFormData({ ...formData, custoMotorista: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                />
              </div>
              <div className="md:col-span-2">
                <label className="form-label">
                  Foto do Veículo
                </label>
                <div className="space-y-3">
                  <div className="relative w-full h-48 rounded-lg overflow-hidden bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                    {previewFoto ? (
                      <img src={previewFoto} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-secondary">
                        <ImageIcon className="h-12 w-12 mb-2 opacity-50" />
                        <span className="text-sm">Nenhuma imagem</span>
                      </div>
                    )}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                      accept="image/*"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-2 right-2 bg-primary-600 p-2 rounded-full text-white hover:bg-primary-700 transition-colors"
                      title="Alterar foto"
                    >
                      <Camera className="h-5 w-5" />
                    </button>
                    {previewFoto && (
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewFoto(null);
                          setFormData(prev => ({ ...prev, foto: '' }));
                        }}
                        className="absolute top-2 right-2 bg-red-600 p-1 rounded-full text-white hover:bg-red-700 transition-colors"
                        title="Remover foto"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-muted">
                    Opcional: Faça upload de uma foto do veículo ou deixe em branco para usar a imagem padrão do modelo.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => { setShowForm(false); resetForm(); }}
                className="px-6 py-2.5 border border-white/30 rounded-lg text-gray-200 hover:bg-white/10 hover:border-white/50 transition-all duration-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                {editingId ? "Salvar Alterações" : "Salvar"}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-dark rounded-xl p-5 border border-green-500/20 hover:border-green-500/40 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20">
              <Truck className="h-7 w-7 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Veículos Ativos</p>
              <p className="text-3xl font-bold text-white">{veiculosAtivos}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-orange-500/20 hover:border-orange-500/40 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20">
              <Settings className="h-7 w-7 text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Em Manutenção</p>
              <p className="text-3xl font-bold text-white">{veiculosManutencao}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-cyan-500/20 hover:border-cyan-500/40 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
              <DollarSign className="h-7 w-7 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Custo Total</p>
              <p className="text-2xl font-bold text-white">R$ {totalGasto.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20">
              <Gauge className="h-7 w-7 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Total Frota</p>
              <p className="text-3xl font-bold text-white">{veiculos.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="KM/L por Veículo" glow>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={dadosGrafico}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis 
                dataKey="veiculo" 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={70}
              />
              <YAxis stroke={axisColor} tick={{ fill: axisColor, fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`,
                  borderRadius: '8px',
                  color: tooltipText
                }}
              />
              <Bar dataKey="kml" fill="#06b6d4" name="KM/L" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Custo por Veículo" glow>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={dadosGrafico}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis 
                dataKey="veiculo" 
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={70}
              />
              <YAxis stroke={axisColor} tick={{ fill: axisColor, fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`,
                  borderRadius: '8px',
                  color: tooltipText
                }}
                formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Custo']}
              />
              <Bar dataKey="gasto" fill="#f97316" name="Custo (R$)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Título da Frota */}
      <div className="flex items-center gap-3">
        <Truck className="h-6 w-6 text-cyan-400" />
        <h2 className="text-2xl font-bold text-white">Frota Completa</h2>
        <span className="text-blue-300/60">({veiculos.length} veículos)</span>
      </div>

      {/* Cards dos Veículos */}
      <div>
        {veiculosComKPIs.length === 0 ? (
          <div className="text-center py-16">
            <div className="p-6 rounded-full bg-blue-500/10 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <Truck className="h-12 w-12 text-blue-400/50" />
            </div>
            <p className="text-blue-300/70 text-lg">Nenhum veículo cadastrado</p>
            <p className="text-blue-300/50 text-sm mt-2">Clique em "Novo Veículo" para começar</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {veiculosComKPIs.map((veiculo) => (
              <div
                key={veiculo.id}
                className="glass-dark rounded-2xl overflow-hidden border border-white/10 hover:border-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/10 transition-all duration-300 group"
              >
                {/* Imagem do Veículo */}
                <div 
                  className="relative w-full h-44 cursor-pointer bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center overflow-hidden"
                  onClick={() => setSelectedVeiculo(veiculo.id)}
                >
                  {veiculo.foto || getVeiculoImagem(veiculo.modelo) ? (
                    <img
                      src={veiculo.foto || getVeiculoImagem(veiculo.modelo)}
                      alt={veiculo.modelo}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = `<div class="flex flex-col items-center justify-center h-full text-primary"><svg class="h-16 w-16 mb-2 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span class="text-sm text-blue-300/50">${veiculo.modelo}</span></div>`;
                        }
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full">
                      <Truck className="h-16 w-16 mb-2 text-blue-400/30" />
                      <span className="text-sm text-blue-300/50">{veiculo.modelo}</span>
                    </div>
                  )}
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                  
                  {/* Status Badge */}
                  <div className="absolute top-3 left-3">
                    {getStatusIcon(veiculo.status)}
                  </div>
                  
                  {canEdit() && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditFoto(veiculo.id, veiculo.foto);
                      }}
                      className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm p-2 rounded-lg text-white hover:bg-cyan-500/80 transition-all opacity-0 group-hover:opacity-100"
                      title="Editar foto"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  )}
                  
                  {/* Nome do veículo no overlay */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="text-xl font-bold text-white drop-shadow-lg">{veiculo.modelo}</h3>
                    <p className="text-sm text-blue-200/80">{veiculo.placa} • {veiculo.ano}</p>
                  </div>
                </div>

                {/* Conteúdo do Card */}
                <div className="p-5">
                  {/* Ações */}
                  {canEdit() && (
                    <div className="flex justify-end gap-2 mb-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(veiculo);
                        }}
                        className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors"
                        title="Editar veículo"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(veiculo.id, veiculo.modelo, e)}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                        title="Excluir veículo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  
                  {/* KPIs Grid */}
                  <div 
                    className="grid grid-cols-2 gap-3 cursor-pointer"
                    onClick={() => setSelectedVeiculo(veiculo.id)}
                  >
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <p className="text-xs text-blue-300/50 mb-1">KM Atual</p>
                      <p className="text-sm font-semibold text-white">{veiculo.kmAtual.toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <p className="text-xs text-blue-300/50 mb-1">KM/L</p>
                      <p className="text-sm font-semibold text-cyan-400">{veiculo.kml > 0 ? veiculo.kml.toFixed(2) : 'N/A'}</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <p className="text-xs text-blue-300/50 mb-1">Custo/KM</p>
                      <p className="text-sm font-semibold text-orange-400">R$ {veiculo.custoKML > 0 ? veiculo.custoKML.toFixed(2) : '0.00'}</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <p className="text-xs text-blue-300/50 mb-1">Motorista</p>
                      <p className="text-sm font-semibold text-emerald-400">R$ {(veiculo.custoMotorista || 0).toFixed(2)}</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <p className="text-xs text-blue-300/50 mb-1">Manut./Mês</p>
                      <p className="text-sm font-semibold text-red-400">R$ {veiculo.gastoManutencao.toFixed(2)}</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <p className="text-xs text-blue-300/50 mb-1">Manut./Dia</p>
                      <p className="text-sm font-semibold text-red-300">R$ {veiculo.gastoManutencaoDiario.toFixed(2)}</p>
                    </div>
                  </div>

                {/* Análise de Rota */}
                {veiculo.rotaAtual && (veiculo.custoRota || veiculo.faturamentoRota) && (
                  <div className="pt-4 border-t border-white/10 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Route className="h-4 w-4 text-secondary" />
                      <span className="text-xs font-medium text-secondary">Rota: {veiculo.rotaAtual}</span>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted">Custo:</span>
                        <span className="text-primary font-medium">R$ {veiculo.custoRota?.toFixed(2) || '0.00'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Faturamento:</span>
                        <span className="text-primary font-medium">R$ {veiculo.faturamentoRota?.toFixed(2) || '0.00'}</span>
                      </div>
                      {veiculo.indiceRota && (
                        <div className="flex justify-between items-center pt-1 border-t border-white/10">
                          <span className="text-muted">Lucro:</span>
                          <div className="flex items-center gap-2">
                            {veiculo.indiceRota.status === 'lucro' && (
                              <TrendingUp className="h-4 w-4 text-green-500" />
                            )}
                            {veiculo.indiceRota.status === 'prejuizo' && (
                              <TrendingDown className="h-4 w-4 text-red-500" />
                            )}
                            {veiculo.indiceRota.status === 'equilibrio' && (
                              <Minus className="h-4 w-4 text-yellow-500" />
                            )}
                            <span
                              className={`font-bold ${
                                veiculo.indiceRota.status === 'lucro'
                                  ? 'text-green-500'
                                  : veiculo.indiceRota.status === 'prejuizo'
                                  ? 'text-red-500'
                                  : 'text-yellow-500'
                              }`}
                            >
                              R$ {veiculo.indiceRota.lucro.toFixed(2)} ({veiculo.indiceRota.percentual > 0 ? '+' : ''}{veiculo.indiceRota.percentual.toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    {veiculo.indiceRota && (
                      <div className="mt-2 pt-2 border-t border-white/10">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted">Status:</span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              veiculo.indiceRota.status === 'lucro'
                                ? 'bg-green-500/20 text-green-400'
                                : veiculo.indiceRota.status === 'prejuizo'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-yellow-500/20 text-yellow-400'
                            }`}
                          >
                            {veiculo.indiceRota.status === 'lucro'
                              ? '✓ Lucrativo'
                              : veiculo.indiceRota.status === 'prejuizo'
                              ? '⚠ Atenção'
                              : '= Equilíbrio'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                  {/* Custo Total */}
                  <div 
                    className="mt-4 pt-4 border-t border-white/10 cursor-pointer"
                    onClick={() => setSelectedVeiculo(veiculo.id)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xs text-blue-300/50">Custo Total</p>
                        <p className="text-xs text-blue-300/30">(KM + Motorista + Manut.)</p>
                      </div>
                      <p className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                        R$ {veiculo.gastoTotal.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Detalhes do Veículo */}
      {selectedVeiculo && veiculoSelecionado && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedVeiculo(null)}>
          <div className="glass-dark rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 backdrop-blur-lg border-b border-white/10 p-6 flex justify-between items-center z-10">
              <div>
                <h2 className="text-2xl font-bold text-primary">{veiculoSelecionado.modelo}</h2>
                <p className="text-sm text-secondary mt-1">{veiculoSelecionado.placa} - {veiculoSelecionado.ano} | {veiculoSelecionado.tipo}</p>
              </div>
              <button
                onClick={() => setSelectedVeiculo(null)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="h-6 w-6 text-primary" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* KPIs Resumidos */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass rounded-lg p-4">
                  <p className="text-xs text-secondary mb-1">KM/L Mensal</p>
                  <p className="text-xl font-bold text-primary">
                    {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.kml > 0 
                      ? veiculosComKPIs.find(v => v.id === selectedVeiculo)?.kml.toFixed(2) 
                      : 'N/A'}
                  </p>
                </div>
                <div className="glass rounded-lg p-4">
                  <p className="text-xs text-secondary mb-1">Total Manutenções</p>
                  <p className="text-xl font-bold text-primary">{manutencoesVeiculo.length}</p>
                </div>
                <div className="glass rounded-lg p-4">
                  <p className="text-xs text-secondary mb-1">Gasto Total</p>
                  <p className="text-xl font-bold text-primary">
                    R$ {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.gastoTotal.toFixed(2)}
                  </p>
                </div>
                <div className="glass rounded-lg p-4">
                  <p className="text-xs text-secondary mb-1">KM Atual</p>
                  <p className="text-xl font-bold text-primary">
                    {veiculoSelecionado.kmAtual.toLocaleString('pt-BR')} km
                  </p>
                </div>
              </div>

              {/* Análise de Rota */}
              {veiculoSelecionado.rotaAtual && (veiculoSelecionado.custoRota || veiculoSelecionado.faturamentoRota) && (
                <Card title={`Análise da Rota: ${veiculoSelecionado.rotaAtual}`}>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="glass rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Route className="h-5 w-5 text-secondary" />
                        <p className="text-sm font-medium text-secondary">Custo da Rota</p>
                      </div>
                      <p className="text-2xl font-bold text-primary">
                        R$ {veiculoSelecionado.custoRota?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                    <div className="glass rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-5 w-5 text-secondary" />
                        <p className="text-sm font-medium text-secondary">Faturamento</p>
                      </div>
                      <p className="text-2xl font-bold text-primary">
                        R$ {veiculoSelecionado.faturamentoRota?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                    <div className={`glass rounded-lg p-4 ${
                      veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'lucro'
                        ? 'bg-green-500/10 border border-green-500/30'
                        : veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'prejuizo'
                        ? 'bg-red-500/10 border border-red-500/30'
                        : veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'equilibrio'
                        ? 'bg-yellow-500/10 border border-yellow-500/30'
                        : ''
                    }`}>
                      <div className="flex items-center gap-2 mb-2">
                        {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'lucro' && (
                          <TrendingUp className="h-5 w-5 text-green-500" />
                        )}
                        {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'prejuizo' && (
                          <TrendingDown className="h-5 w-5 text-red-500" />
                        )}
                        {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'equilibrio' && (
                          <Minus className="h-5 w-5 text-yellow-500" />
                        )}
                        <p className="text-sm font-medium text-secondary">Lucro/Prejuízo</p>
                      </div>
                      {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota ? (
                        <>
                          <p className={`text-2xl font-bold ${
                            veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'lucro'
                              ? 'text-green-500'
                              : veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'prejuizo'
                              ? 'text-red-500'
                              : 'text-yellow-500'
                          }`}>
                            R$ {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.lucro.toFixed(2)}
                          </p>
                          <p className={`text-sm mt-1 ${
                            veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'lucro'
                              ? 'text-green-400'
                              : veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'prejuizo'
                              ? 'text-red-400'
                              : 'text-yellow-400'
                          }`}>
                            {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.percentual && veiculosComKPIs.find(v => v.id === selectedVeiculo)!.indiceRota!.percentual > 0 ? '+' : ''}
                            {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.percentual.toFixed(1)}%
                          </p>
                        </>
                      ) : (
                        <p className="text-lg text-muted">N/A</p>
                      )}
                    </div>
                  </div>
                  {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota && (
                    <div className="mt-4 p-4 glass rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-secondary">Status da Rota:</span>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'lucro'
                              ? 'bg-green-500/20 text-green-400'
                              : veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'prejuizo'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'lucro'
                            ? '✓ Rota Lucrativa'
                            : veiculosComKPIs.find(v => v.id === selectedVeiculo)?.indiceRota?.status === 'prejuizo'
                            ? '⚠ Rota com Prejuízo - Atenção Necessária'
                            : '= Rota em Equilíbrio'}
                        </span>
                      </div>
                    </div>
                  )}
                </Card>
              )}

              {/* Gráfico Comparativo Mensal */}
              {dadosMensais.length > 0 && (
                <Card title="Comparativo Mensal - Manutenções e Trocas de Peças">
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={dadosMensais}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis 
                        dataKey="mes" 
                        stroke={axisColor}
                        tick={{ fill: axisColor, fontSize: 12 }}
                      />
                      <YAxis 
                        yAxisId="left"
                        stroke={axisColor}
                        tick={{ fill: axisColor, fontSize: 12 }}
                        label={{ value: 'Quantidade', angle: -90, position: 'insideLeft', fill: axisColor }}
                      />
                      <YAxis 
                        yAxisId="right"
                        orientation="right"
                        stroke={axisColor}
                        tick={{ fill: axisColor, fontSize: 12 }}
                        label={{ value: 'Valor (R$)', angle: 90, position: 'insideRight', fill: axisColor }}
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
                      />
                      <Bar 
                        yAxisId="right"
                        dataKey="valor" 
                        fill="#f59e0b" 
                        name="Valor Total (R$)"
                        radius={[4, 4, 0, 0]}
                      />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="manutencoes" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        name="Quantidade de Manutenções"
                        dot={{ fill: '#3b82f6', r: 4 }}
                      />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="pecas" 
                        stroke="#10b981" 
                        strokeWidth={2}
                        name="Trocas de Peças"
                        dot={{ fill: '#10b981', r: 4 }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </Card>
              )}

              {/* Últimas Manutenções */}
              <Card title="Últimas Manutenções">
                {manutencoesVeiculo.length === 0 ? (
                  <div className="text-center py-8">
                    <Wrench className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-secondary">Nenhuma manutenção registrada para este veículo</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {manutencoesVeiculo.slice(0, 10).map((manutencao) => (
                      <div
                        key={manutencao.id}
                        className="glass rounded-lg p-4 border border-white/10 hover:border-primary-500/50 transition-all"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Calendar className="h-4 w-4 text-secondary" />
                              <span className="text-sm font-medium text-primary">
                                {format(new Date(manutencao.data), 'dd/MM/yyyy', { locale: ptBR })}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300">
                                {getLabelTipo(manutencao.tipo)}
                              </span>
                              {manutencao.servico && (
                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300">
                                  {getLabelServico(manutencao.servico)}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-primary">R$ {manutencao.valor.toFixed(2)}</p>
                            <p className="text-xs text-secondary">{manutencao.kmVeiculo.toLocaleString('pt-BR')} km</p>
                          </div>
                        </div>
                        {(manutencao.peca || manutencao.pecaOutros) && (
                          <div className="mt-2 pt-2 border-t border-white/10">
                            <p className="text-sm text-secondary">
                              <span className="font-medium">Peça/Serviço:</span> {manutencao.peca || manutencao.pecaOutros}
                            </p>
                          </div>
                        )}
                        {manutencao.descricao && (
                          <div className="mt-2">
                            <p className="text-sm text-secondary">{manutencao.descricao}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Edição de Foto */}
      {editingFotoId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={handleCancelEditFoto}>
          <div className="glass-dark rounded-lg max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-primary">Editar Foto do Veículo</h3>
                <button
                  onClick={handleCancelEditFoto}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-primary" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="relative w-full h-64 rounded-lg overflow-hidden bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                  {previewFotoEdit ? (
                    <img src={previewFotoEdit} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-secondary">
                      <ImageIcon className="h-16 w-16 mb-2 opacity-50" />
                      <span className="text-sm">Nenhuma imagem</span>
                    </div>
                  )}
                  <input
                    type="file"
                    ref={fileInputRefEdit}
                    onChange={handleFileChangeEdit}
                    className="hidden"
                    accept="image/*"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRefEdit.current?.click()}
                    className="absolute bottom-2 right-2 bg-primary-600 p-2 rounded-full text-white hover:bg-primary-700 transition-colors"
                    title="Alterar foto"
                  >
                    <Camera className="h-5 w-5" />
                  </button>
                  {previewFotoEdit && (
                    <button
                      type="button"
                      onClick={() => setPreviewFotoEdit(null)}
                      className="absolute top-2 right-2 bg-red-600 p-1 rounded-full text-white hover:bg-red-700 transition-colors"
                      title="Remover foto"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={handleCancelEditFoto}
                    className="px-6 py-2.5 border border-white/30 rounded-lg text-gray-200 hover:bg-white/10 hover:border-white/50 transition-all duration-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveFoto}
                    className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Salvar Foto
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GerenciamentoFrota;

