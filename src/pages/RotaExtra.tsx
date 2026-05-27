import { useState } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { MapPin, Plus, Edit2, Trash2, X, Calendar, Truck, User, DollarSign, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';

interface RotaExtra {
  id: string;
  data: Date;
  veiculoId: string;
  motoristaId: string;
  origem: string;
  destino: string;
  distanciaKm: number;
  valorFrete: number;
  custoEstimado: number;
  observacao?: string;
  status: 'pendente' | 'em_andamento' | 'concluida' | 'cancelada';
}

const RotaExtraPage = () => {
  const { veiculos, motoristas } = useApp();
  const { canEdit } = useAuth();
  const [rotasExtras, setRotasExtras] = useState<RotaExtra[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    data: format(new Date(), 'yyyy-MM-dd'),
    veiculoId: '',
    motoristaId: '',
    origem: '',
    destino: '',
    distanciaKm: '',
    valorFrete: '',
    custoEstimado: '',
    observacao: '',
    status: 'pendente' as 'pendente' | 'em_andamento' | 'concluida' | 'cancelada',
  });

  const resetForm = () => {
    setFormData({
      data: format(new Date(), 'yyyy-MM-dd'),
      veiculoId: '',
      motoristaId: '',
      origem: '',
      destino: '',
      distanciaKm: '',
      valorFrete: '',
      custoEstimado: '',
      observacao: '',
      status: 'pendente',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      setRotasExtras(rotasExtras.map(r => 
        r.id === editingId 
          ? {
              ...r,
              data: new Date(formData.data),
              veiculoId: formData.veiculoId,
              motoristaId: formData.motoristaId,
              origem: formData.origem,
              destino: formData.destino,
              distanciaKm: parseFloat(formData.distanciaKm),
              valorFrete: parseFloat(formData.valorFrete),
              custoEstimado: parseFloat(formData.custoEstimado),
              observacao: formData.observacao,
              status: formData.status,
            }
          : r
      ));
    } else {
      const novaRota: RotaExtra = {
        id: Date.now().toString(),
        data: new Date(formData.data),
        veiculoId: formData.veiculoId,
        motoristaId: formData.motoristaId,
        origem: formData.origem,
        destino: formData.destino,
        distanciaKm: parseFloat(formData.distanciaKm),
        valorFrete: parseFloat(formData.valorFrete),
        custoEstimado: parseFloat(formData.custoEstimado),
        observacao: formData.observacao,
        status: formData.status,
      };
      setRotasExtras([...rotasExtras, novaRota]);
    }
    
    resetForm();
  };

  const handleEdit = (rota: RotaExtra) => {
    setFormData({
      data: format(new Date(rota.data), 'yyyy-MM-dd'),
      veiculoId: rota.veiculoId,
      motoristaId: rota.motoristaId,
      origem: rota.origem,
      destino: rota.destino,
      distanciaKm: rota.distanciaKm.toString(),
      valorFrete: rota.valorFrete.toString(),
      custoEstimado: rota.custoEstimado.toString(),
      observacao: rota.observacao || '',
      status: rota.status,
    });
    setEditingId(rota.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta rota extra?')) {
      setRotasExtras(rotasExtras.filter(r => r.id !== id));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendente': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'em_andamento': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'concluida': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'cancelada': return 'bg-red-500/20 text-red-300 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pendente': return 'Pendente';
      case 'em_andamento': return 'Em Andamento';
      case 'concluida': return 'Concluída';
      case 'cancelada': return 'Cancelada';
      default: return status;
    }
  };

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Data', key: 'data', width: 12 },
      { header: 'Veículo', key: 'veiculo', width: 20 },
      { header: 'Motorista', key: 'motorista', width: 20 },
      { header: 'Origem', key: 'origem', width: 25 },
      { header: 'Destino', key: 'destino', width: 25 },
      { header: 'Distância (KM)', key: 'distancia', width: 15 },
      { header: 'Valor Frete (R$)', key: 'frete', width: 15 },
      { header: 'Custo (R$)', key: 'custo', width: 15 },
      { header: 'Lucro (R$)', key: 'lucro', width: 15 },
      { header: 'Status', key: 'status', width: 15 },
    ];

    const data = rotasExtras.map(r => {
      const veiculo = veiculos.find(v => v.id === r.veiculoId);
      const motorista = motoristas.find(m => m.id === r.motoristaId);
      return {
        data: format(new Date(r.data), 'dd/MM/yyyy', { locale: ptBR }),
        veiculo: veiculo ? `${veiculo.modelo} - ${veiculo.placa}` : 'N/A',
        motorista: motorista?.nome || 'N/A',
        origem: r.origem,
        destino: r.destino,
        distancia: r.distanciaKm,
        frete: r.valorFrete,
        custo: r.custoEstimado,
        lucro: r.valorFrete - r.custoEstimado,
        status: getStatusLabel(r.status),
      };
    });

    exportToExcel([{ name: 'Rotas Extras', data, columns }], 'Rotas_Extras');
  };

  // Cálculos
  const totalFrete = rotasExtras.reduce((acc, r) => acc + r.valorFrete, 0);
  const totalCusto = rotasExtras.reduce((acc, r) => acc + r.custoEstimado, 0);
  const totalLucro = totalFrete - totalCusto;
  const totalKm = rotasExtras.reduce((acc, r) => acc + r.distanciaKm, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <MapPin className="h-8 w-8 mr-3 text-emerald-400" />
            Rotas Extras
          </h1>
          <p className="mt-2 text-sm text-blue-300/70">
            Gerenciamento de rotas extras e fretes adicionais
          </p>
        </div>
        <div className="flex gap-3">
          <ExportButton onClick={handleExport} />
          {canEdit() && (
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-lg"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nova Rota Extra
            </button>
          )}
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-dark rounded-xl p-5 border border-emerald-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-emerald-500/20">
              <MapPin className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Total Rotas</p>
              <p className="text-2xl font-bold text-white">{rotasExtras.length}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-cyan-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-cyan-500/20">
              <DollarSign className="h-6 w-6 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Total Frete</p>
              <p className="text-2xl font-bold text-white">R$ {totalFrete.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-orange-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-orange-500/20">
              <Truck className="h-6 w-6 text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Total KM</p>
              <p className="text-2xl font-bold text-white">{totalKm.toLocaleString('pt-BR')}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-green-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-green-500/20">
              <DollarSign className="h-6 w-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Lucro Total</p>
              <p className={`text-2xl font-bold ${totalLucro >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                R$ {totalLucro.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Formulário */}
      {showForm && canEdit() && (
        <Card title={editingId ? "Editar Rota Extra" : "Nova Rota Extra"} glow>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                <label className="form-label">Origem</label>
                <input
                  type="text"
                  required
                  value={formData.origem}
                  onChange={(e) => setFormData({ ...formData, origem: e.target.value })}
                  className="form-input"
                  placeholder="Cidade/Local de origem"
                />
              </div>
              <div>
                <label className="form-label">Destino</label>
                <input
                  type="text"
                  required
                  value={formData.destino}
                  onChange={(e) => setFormData({ ...formData, destino: e.target.value })}
                  className="form-input"
                  placeholder="Cidade/Local de destino"
                />
              </div>
              <div>
                <label className="form-label">Distância (KM)</label>
                <input
                  type="number"
                  required
                  value={formData.distanciaKm}
                  onChange={(e) => setFormData({ ...formData, distanciaKm: e.target.value })}
                  className="form-input"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="form-label">Valor do Frete (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.valorFrete}
                  onChange={(e) => setFormData({ ...formData, valorFrete: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="form-label">Custo Estimado (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.custoEstimado}
                  onChange={(e) => setFormData({ ...formData, custoEstimado: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="form-label">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="form-select"
                >
                  <option value="pendente">Pendente</option>
                  <option value="em_andamento">Em Andamento</option>
                  <option value="concluida">Concluída</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>
              <div className="md:col-span-2 lg:col-span-3">
                <label className="form-label">Observação</label>
                <textarea
                  value={formData.observacao}
                  onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
                  rows={2}
                  className="form-textarea"
                  placeholder="Observações adicionais..."
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 border border-white/30 rounded-lg text-blue-200 hover:bg-white/10 transition-all flex items-center"
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg flex items-center"
              >
                {editingId ? <Edit2 className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                {editingId ? 'Salvar' : 'Cadastrar'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Lista de Rotas Extras */}
      {rotasExtras.length === 0 ? (
        <Card>
          <div className="text-center py-16">
            <div className="p-6 rounded-full bg-emerald-500/10 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <MapPin className="h-12 w-12 text-emerald-400/50" />
            </div>
            <p className="text-blue-300/70 text-lg">Nenhuma rota extra cadastrada</p>
            <p className="text-blue-300/50 text-sm mt-2">Clique em "Nova Rota Extra" para começar</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rotasExtras
            .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
            .map((rota) => {
              const veiculo = veiculos.find(v => v.id === rota.veiculoId);
              const motorista = motoristas.find(m => m.id === rota.motoristaId);
              const lucro = rota.valorFrete - rota.custoEstimado;
              
              return (
                <div
                  key={rota.id}
                  className="glass-dark rounded-xl p-5 border border-white/10 hover:border-emerald-500/30 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-emerald-500/20">
                        <MapPin className="h-5 w-5 text-emerald-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">{rota.origem}</p>
                        <p className="text-xs text-blue-300/70">→ {rota.destino}</p>
                      </div>
                    </div>
                    {canEdit() && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEdit(rota)}
                          className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-400 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(rota.id)}
                          className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-blue-400/70" />
                      <span className="text-blue-300/70">{format(new Date(rota.data), 'dd/MM/yyyy', { locale: ptBR })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Truck className="h-4 w-4 text-blue-400/70" />
                      <span className="text-blue-300/70">{veiculo?.modelo || 'N/A'} - {veiculo?.placa || ''}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-blue-400/70" />
                      <span className="text-blue-300/70">{motorista?.nome || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(rota.status)}`}>
                      {getStatusLabel(rota.status)}
                    </span>
                    <span className="text-sm text-blue-300/70">{rota.distanciaKm} km</span>
                  </div>

                  <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-xs text-blue-300/50">Frete</p>
                      <p className="text-sm font-semibold text-cyan-400">R$ {rota.valorFrete.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-300/50">Custo</p>
                      <p className="text-sm font-semibold text-orange-400">R$ {rota.custoEstimado.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-300/50">Lucro</p>
                      <p className={`text-sm font-semibold ${lucro >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        R$ {lucro.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};

export default RotaExtraPage;


