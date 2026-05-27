import { useState } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Route, Plus, Trash2, Send, MapPin, Loader, X } from 'lucide-react';
import { roteirizarPontos, enviarRotaWhatsApp } from '../services/api';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';

const GeradorRota = () => {
  const { veiculos, motoristas, rotas, addRota, nomenclaturasRotas, addNomenclaturaRota, deleteNomenclaturaRota } = useApp();
  const [formData, setFormData] = useState({
    nome: '',
    veiculoId: '',
    motoristaId: '',
    data: format(new Date(), 'yyyy-MM-dd'),
    pontos: [] as string[],
  });
  const [novoPonto, setNovoPonto] = useState('');
  const [rotaGerada, setRotaGerada] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [showNomenclaturaForm, setShowNomenclaturaForm] = useState(false);
  const [nomenclaturaForm, setNomenclaturaForm] = useState({
    nome: '',
    descricao: '',
  });

  const pontosExemplo = [
    'HMAR',
    'HOSP. NOVO',
    'CTRENAL',
    'MEMORIAL GUARARAPES',
    'CLINICA ALL',
    'UPA SOTAVE',
    'DOM HELDER',
    'DIALISE DO CABO',
    'PALMARES',
  ];

  const adicionarPonto = () => {
    if (novoPonto.trim()) {
      setFormData({
        ...formData,
        pontos: [...formData.pontos, novoPonto.trim()],
      });
      setNovoPonto('');
    }
  };

  const removerPonto = (index: number) => {
    setFormData({
      ...formData,
      pontos: formData.pontos.filter((_, i) => i !== index),
    });
  };

  const adicionarPontoExemplo = (ponto: string) => {
    if (!formData.pontos.includes(ponto)) {
      setFormData({
        ...formData,
        pontos: [...formData.pontos, ponto],
      });
    }
  };

  const gerarRota = async () => {
    if (formData.pontos.length < 2) {
      alert('Adicione pelo menos 2 pontos para gerar a rota');
      return;
    }

    setLoading(true);
    try {
      // Simular roteirização (em produção, usar API real)
      const resultado = await roteirizarPontos(formData.pontos);
      const ordem = resultado.ordem || formData.pontos;

      const veiculo = veiculos.find(v => v.id === formData.veiculoId);
      const motorista = motoristas.find(m => m.id === formData.motoristaId);

      const dataFormatada = format(new Date(formData.data), "dd/MM/yyyy", { locale: ptBR });
      const nomeRota = formData.nome || `ROTA ${dataFormatada}`;

      let rotaTexto = `Segue programação - ${dataFormatada}\n`;
      rotaTexto += `ROTA: ${nomeRota} | VEÍCULO: ${veiculo ? `${veiculo.modelo} ${veiculo.placa}` : 'N/A'} | MOTORISTA: ${motorista?.nome || 'N/A'}\n\n`;

      ordem.forEach((ponto, index) => {
        rotaTexto += `${index + 1} - ${ponto}\n`;
      });

      if (resultado.distancia > 0) {
        rotaTexto += `\nDistância total: ${resultado.distancia.toFixed(2)} km\n`;
        rotaTexto += `Tempo estimado: ${Math.round(resultado.tempo)} minutos\n`;
      }

      setRotaGerada(rotaTexto);

      // Salvar rota
      addRota({
        id: Date.now().toString(),
        nome: nomeRota,
        pontos: formData.pontos,
        veiculoId: formData.veiculoId,
        motoristaId: formData.motoristaId,
        data: new Date(formData.data),
        ordemOtimizada: ordem,
        distanciaTotal: resultado.distancia,
        tempoEstimado: resultado.tempo,
      });
    } catch (error) {
      console.error('Erro ao gerar rota:', error);
      alert('Erro ao gerar rota. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const enviarWhatsApp = () => {
    if (!rotaGerada) {
      alert('Gere a rota primeiro');
      return;
    }

    const motorista = motoristas.find(m => m.id === formData.motoristaId);
    if (!motorista?.telefone) {
      alert('Motorista não possui telefone cadastrado');
      return;
    }

    // Remover caracteres não numéricos do telefone
    const telefone = motorista.telefone.replace(/\D/g, '');
    enviarRotaWhatsApp(rotaGerada, telefone);
  };

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Nome', key: 'nome', width: 25 },
      { header: 'Data', key: 'data', width: 12 },
      { header: 'Veículo', key: 'veiculo', width: 25 },
      { header: 'Motorista', key: 'motorista', width: 20 },
      { header: 'Pontos', key: 'pontos', width: 30 },
      { header: 'Distância (km)', key: 'distancia', width: 15 },
      { header: 'Tempo (min)', key: 'tempo', width: 15 },
    ];

    const data = rotas.map(r => {
      const veiculo = veiculos.find(v => v.id === r.veiculoId);
      const motorista = motoristas.find(m => m.id === r.motoristaId);
      return {
        nome: r.nome,
        data: format(new Date(r.data), 'dd/MM/yyyy', { locale: ptBR }),
        veiculo: veiculo ? `${veiculo.modelo} - ${veiculo.placa}` : 'N/A',
        motorista: motorista?.nome || 'N/A',
        pontos: r.ordemOtimizada?.join(', ') || r.pontos.join(', '),
        distancia: r.distanciaTotal?.toFixed(2) || 'N/A',
        tempo: r.tempoEstimado ? Math.round(r.tempoEstimado).toString() : 'N/A',
      };
    });

    exportToExcel([{ name: 'Rotas', data, columns }], 'Rotas_Geradas');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Gerador de Rota</h1>
          <p className="mt-2 text-sm text-secondary">
            Crie rotas otimizadas e envie para o WhatsApp do motorista
          </p>
        </div>
        <ExportButton onClick={handleExport} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Configurar Rota">
          <div className="space-y-4">
            <div>
              <label className="form-label">
                Nome da Rota
              </label>
              <div className="flex gap-2">
                <select
                  value={formData.nome}
                  onChange={(e) => {
                    const nomenclatura = nomenclaturasRotas.find(n => n.nome === e.target.value);
                    setFormData({ 
                      ...formData, 
                      nome: e.target.value,
                      pontos: nomenclatura?.pontosPadrao || formData.pontos
                    });
                  }}
                  className="form-select flex-1"
                >
                  <option value="">Selecione ou digite uma rota</option>
                  {nomenclaturasRotas.map((n) => (
                    <option key={n.id} value={n.nome}>
                      {n.nome} {n.descricao ? `- ${n.descricao}` : ''}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex: MCZ, Recife"
                  className="form-input flex-1"
                />
                <button
                  type="button"
                  onClick={() => setShowNomenclaturaForm(true)}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all duration-300"
                  title="Salvar nomenclatura"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              {nomenclaturasRotas.length > 0 && (
                <p className="text-xs text-muted mt-1">
                  {nomenclaturasRotas.length} nomenclatura(s) salva(s)
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">
                  Veículo
                </label>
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
                <label className="form-label">
                  Motorista
                </label>
                <select
                  required
                  value={formData.motoristaId}
                  onChange={(e) => setFormData({ ...formData, motoristaId: e.target.value })}
                  className="form-select"
                >
                  <option value="">Selecione um motorista</option>
                  {motoristas.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">
                Data
              </label>
              <input
                type="date"
                required
                value={formData.data}
                onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">
                Pontos de Entrega
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={novoPonto}
                  onChange={(e) => setNovoPonto(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && adicionarPonto()}
                  placeholder="Digite um ponto"
                  className="form-input flex-1"
                />
                <button
                  type="button"
                  onClick={adicionarPonto}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 flex items-center transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>

              <div className="mb-3">
                <p className="text-xs text-gray-300 mb-2">Pontos de exemplo:</p>
                <div className="flex flex-wrap gap-2">
                  {pontosExemplo.map((ponto) => (
                    <button
                      key={ponto}
                      type="button"
                      onClick={() => adicionarPontoExemplo(ponto)}
                      disabled={formData.pontos.includes(ponto)}
                      className={`px-3 py-1 text-xs rounded-full border transition-all ${
                        formData.pontos.includes(ponto)
                          ? 'bg-white/5 text-muted border-white/10 cursor-not-allowed'
                          : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30 hover:bg-cyan-500/30 hover:border-cyan-500/50'
                      }`}
                    >
                      <MapPin className="h-3 w-3 inline mr-1" />
                      {ponto}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {formData.pontos.map((ponto, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 glass-dark rounded-lg"
                  >
                    <span className="text-sm text-white">
                      {index + 1}. {ponto}
                    </span>
                    <button
                      type="button"
                      onClick={() => removerPonto(index)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={gerarRota}
              disabled={loading || formData.pontos.length < 2}
              className="w-full px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 mr-2 animate-spin" />
                  Gerando rota...
                </>
              ) : (
                <>
                  <Route className="h-5 w-5 mr-2" />
                  Gerar Rota Otimizada
                </>
              )}
            </button>
          </div>
        </Card>

        <Card title="Rota Gerada">
          {rotaGerada ? (
            <div className="space-y-4">
              <div className="glass-dark p-4 rounded-lg">
                <pre className="whitespace-pre-wrap text-sm text-white font-mono">
                  {rotaGerada}
                </pre>
              </div>
              <button
                onClick={enviarWhatsApp}
                className="w-full px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <Send className="h-5 w-5 mr-2" />
                Enviar para WhatsApp
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(rotaGerada);
                  alert('Rota copiada para a área de transferência!');
                }}
                className="w-full px-4 py-2.5 border border-white/30 text-gray-200 rounded-lg hover:bg-white/10 hover:border-white/50 transition-all duration-300"
              >
                Copiar Rota
              </button>
            </div>
          ) : (
            <div className="text-center py-12">
              <Route className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-secondary">Configure e gere uma rota</p>
            </div>
          )}
        </Card>
      </div>

      {/* Modal de Salvar Nomenclatura */}
      {showNomenclaturaForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowNomenclaturaForm(false)}>
          <div className="glass-dark rounded-lg max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-primary">Salvar Nomenclatura de Rota</h3>
                <button
                  onClick={() => setShowNomenclaturaForm(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-primary" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="form-label">
                    Nome da Rota *
                  </label>
                  <input
                    type="text"
                    value={nomenclaturaForm.nome}
                    onChange={(e) => setNomenclaturaForm({ ...nomenclaturaForm, nome: e.target.value })}
                    placeholder="Ex: MCZ, Recife, Maceió"
                    className="form-input"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">
                    Descrição (opcional)
                  </label>
                  <input
                    type="text"
                    value={nomenclaturaForm.descricao}
                    onChange={(e) => setNomenclaturaForm({ ...nomenclaturaForm, descricao: e.target.value })}
                    placeholder="Ex: Rota para Maceió"
                    className="form-input"
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNomenclaturaForm(false);
                      setNomenclaturaForm({ nome: '', descricao: '' });
                    }}
                    className="px-6 py-2.5 border border-white/30 rounded-lg text-gray-200 hover:bg-white/10 hover:border-white/50 transition-all duration-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (nomenclaturaForm.nome.trim()) {
                        addNomenclaturaRota({
                          id: Date.now().toString(),
                          nome: nomenclaturaForm.nome.trim(),
                          descricao: nomenclaturaForm.descricao.trim() || undefined,
                          pontosPadrao: formData.pontos.length > 0 ? formData.pontos : undefined,
                          criadoEm: new Date(),
                        });
                        setFormData({ ...formData, nome: nomenclaturaForm.nome.trim() });
                        setNomenclaturaForm({ nome: '', descricao: '' });
                        setShowNomenclaturaForm(false);
                        alert('Nomenclatura salva com sucesso!');
                      }
                    }}
                    className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Nomenclaturas Salvas */}
      {nomenclaturasRotas.length > 0 && (
        <Card title="Nomenclaturas de Rotas Salvas">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {nomenclaturasRotas.map((n) => (
              <div
                key={n.id}
                className="glass-dark rounded-lg p-4 border border-white/10 hover:border-primary-500/50 transition-all"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-primary">{n.nome}</h4>
                    {n.descricao && (
                      <p className="text-sm text-secondary">{n.descricao}</p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (window.confirm(`Deseja excluir a nomenclatura "${n.nome}"?`)) {
                        deleteNomenclaturaRota(n.id);
                      }
                    }}
                    className="text-red-400 hover:text-red-300 transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {n.pontosPadrao && n.pontosPadrao.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-muted mb-1">Pontos padrão:</p>
                    <div className="flex flex-wrap gap-1">
                      {n.pontosPadrao.slice(0, 3).map((ponto, idx) => (
                        <span key={idx} className="text-xs px-2 py-1 bg-cyan-500/20 text-cyan-300 rounded">
                          {ponto}
                        </span>
                      ))}
                      {n.pontosPadrao.length > 3 && (
                        <span className="text-xs text-muted">+{n.pontosPadrao.length - 3}</span>
                      )}
                    </div>
                  </div>
                )}
                <button
                  onClick={() => {
                    setFormData({
                      ...formData,
                      nome: n.nome,
                      pontos: n.pontosPadrao || [],
                    });
                  }}
                  className="mt-3 w-full px-3 py-1.5 text-xs bg-cyan-500/20 text-cyan-300 rounded-lg hover:bg-cyan-500/30 transition-colors"
                >
                  Usar esta rota
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default GeradorRota;

