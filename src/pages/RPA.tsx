import { useState } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Bot, Plus, Edit2, Trash2, X, Calendar, Play, Pause, CheckCircle, AlertCircle, Clock, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';

interface RPATask {
  id: string;
  nome: string;
  descricao: string;
  tipo: 'relatorio' | 'integracao' | 'backup' | 'notificacao' | 'calculo' | 'outro';
  frequencia: 'diario' | 'semanal' | 'mensal' | 'manual';
  horarioExecucao?: string;
  ultimaExecucao?: Date;
  proximaExecucao?: Date;
  status: 'ativo' | 'pausado' | 'erro' | 'executando';
  criadoEm: Date;
}

const RPAPage = () => {
  const { canEdit } = useAuth();
  const [tasks, setTasks] = useState<RPATask[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    tipo: 'relatorio' as 'relatorio' | 'integracao' | 'backup' | 'notificacao' | 'calculo' | 'outro',
    frequencia: 'diario' as 'diario' | 'semanal' | 'mensal' | 'manual',
    horarioExecucao: '08:00',
    status: 'ativo' as 'ativo' | 'pausado' | 'erro' | 'executando',
  });

  const resetForm = () => {
    setFormData({
      nome: '',
      descricao: '',
      tipo: 'relatorio',
      frequencia: 'diario',
      horarioExecucao: '08:00',
      status: 'ativo',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      setTasks(tasks.map(t => 
        t.id === editingId 
          ? {
              ...t,
              nome: formData.nome,
              descricao: formData.descricao,
              tipo: formData.tipo,
              frequencia: formData.frequencia,
              horarioExecucao: formData.horarioExecucao,
              status: formData.status,
            }
          : t
      ));
    } else {
      const novaTask: RPATask = {
        id: Date.now().toString(),
        nome: formData.nome,
        descricao: formData.descricao,
        tipo: formData.tipo,
        frequencia: formData.frequencia,
        horarioExecucao: formData.horarioExecucao,
        status: formData.status,
        criadoEm: new Date(),
      };
      setTasks([...tasks, novaTask]);
    }
    
    resetForm();
  };

  const handleEdit = (task: RPATask) => {
    setFormData({
      nome: task.nome,
      descricao: task.descricao,
      tipo: task.tipo,
      frequencia: task.frequencia,
      horarioExecucao: task.horarioExecucao || '08:00',
      status: task.status,
    });
    setEditingId(task.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta automação?')) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const toggleStatus = (id: string) => {
    setTasks(tasks.map(t => 
      t.id === id 
        ? { ...t, status: t.status === 'ativo' ? 'pausado' : 'ativo' }
        : t
    ));
  };

  const executarTask = (id: string) => {
    setTasks(tasks.map(t => 
      t.id === id 
        ? { ...t, status: 'executando', ultimaExecucao: new Date() }
        : t
    ));
    
    // Simular execução
    setTimeout(() => {
      setTasks(prev => prev.map(t => 
        t.id === id 
          ? { ...t, status: 'ativo' }
          : t
      ));
    }, 3000);
  };

  const getTipoLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      relatorio: 'Relatório',
      integracao: 'Integração',
      backup: 'Backup',
      notificacao: 'Notificação',
      calculo: 'Cálculo',
      outro: 'Outro',
    };
    return labels[tipo] || tipo;
  };

  const getTipoColor = (tipo: string) => {
    const colors: Record<string, string> = {
      relatorio: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      integracao: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      backup: 'bg-green-500/20 text-green-300 border-green-500/30',
      notificacao: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      calculo: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      outro: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
    };
    return colors[tipo] || colors.outro;
  };

  const getFrequenciaLabel = (frequencia: string) => {
    const labels: Record<string, string> = {
      diario: 'Diário',
      semanal: 'Semanal',
      mensal: 'Mensal',
      manual: 'Manual',
    };
    return labels[frequencia] || frequencia;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ativo': return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'pausado': return <Pause className="h-4 w-4 text-yellow-400" />;
      case 'erro': return <AlertCircle className="h-4 w-4 text-red-400" />;
      case 'executando': return <Clock className="h-4 w-4 text-blue-400 animate-spin" />;
      default: return null;
    }
  };

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Nome', key: 'nome', width: 25 },
      { header: 'Descrição', key: 'descricao', width: 40 },
      { header: 'Tipo', key: 'tipo', width: 15 },
      { header: 'Frequência', key: 'frequencia', width: 12 },
      { header: 'Horário', key: 'horario', width: 10 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Última Execução', key: 'ultimaExecucao', width: 18 },
    ];

    const data = tasks.map(t => ({
      nome: t.nome,
      descricao: t.descricao,
      tipo: getTipoLabel(t.tipo),
      frequencia: getFrequenciaLabel(t.frequencia),
      horario: t.horarioExecucao || 'N/A',
      status: t.status,
      ultimaExecucao: t.ultimaExecucao ? format(new Date(t.ultimaExecucao), 'dd/MM/yyyy HH:mm', { locale: ptBR }) : 'Nunca',
    }));

    exportToExcel([{ name: 'Automações RPA', data, columns }], 'RPA_Automacoes');
  };

  // Contadores
  const tasksAtivas = tasks.filter(t => t.status === 'ativo').length;
  const tasksPausadas = tasks.filter(t => t.status === 'pausado').length;
  const tasksErro = tasks.filter(t => t.status === 'erro').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <Bot className="h-8 w-8 mr-3 text-violet-400" />
            RPA - Automações
          </h1>
          <p className="mt-2 text-sm text-blue-300/70">
            Robotic Process Automation - Automação de processos
          </p>
        </div>
        <div className="flex gap-3">
          <ExportButton onClick={handleExport} />
          {canEdit() && (
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-lg hover:from-violet-600 hover:to-purple-600 transition-all duration-300 shadow-lg"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nova Automação
            </button>
          )}
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-dark rounded-xl p-5 border border-violet-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-violet-500/20">
              <Bot className="h-6 w-6 text-violet-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Total Automações</p>
              <p className="text-2xl font-bold text-white">{tasks.length}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-green-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-green-500/20">
              <CheckCircle className="h-6 w-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Ativas</p>
              <p className="text-2xl font-bold text-green-400">{tasksAtivas}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-yellow-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-yellow-500/20">
              <Pause className="h-6 w-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Pausadas</p>
              <p className="text-2xl font-bold text-yellow-400">{tasksPausadas}</p>
            </div>
          </div>
        </div>
        <div className="glass-dark rounded-xl p-5 border border-red-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-red-500/20">
              <AlertCircle className="h-6 w-6 text-red-400" />
            </div>
            <div>
              <p className="text-sm text-blue-300/70">Com Erro</p>
              <p className="text-2xl font-bold text-red-400">{tasksErro}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Formulário */}
      {showForm && canEdit() && (
        <Card title={editingId ? "Editar Automação" : "Nova Automação"} glow>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="form-label">Nome da Automação</label>
                <input
                  type="text"
                  required
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="form-input"
                  placeholder="Ex: Relatório Diário de Combustível"
                />
              </div>
              <div>
                <label className="form-label">Tipo</label>
                <select
                  value={formData.tipo}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value as any })}
                  className="form-select"
                >
                  <option value="relatorio">Relatório</option>
                  <option value="integracao">Integração</option>
                  <option value="backup">Backup</option>
                  <option value="notificacao">Notificação</option>
                  <option value="calculo">Cálculo</option>
                  <option value="outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="form-label">Frequência</label>
                <select
                  value={formData.frequencia}
                  onChange={(e) => setFormData({ ...formData, frequencia: e.target.value as any })}
                  className="form-select"
                >
                  <option value="diario">Diário</option>
                  <option value="semanal">Semanal</option>
                  <option value="mensal">Mensal</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
              <div>
                <label className="form-label">Horário de Execução</label>
                <input
                  type="time"
                  value={formData.horarioExecucao}
                  onChange={(e) => setFormData({ ...formData, horarioExecucao: e.target.value })}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="form-select"
                >
                  <option value="ativo">Ativo</option>
                  <option value="pausado">Pausado</option>
                </select>
              </div>
              <div className="md:col-span-2 lg:col-span-3">
                <label className="form-label">Descrição</label>
                <textarea
                  required
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  rows={3}
                  className="form-textarea"
                  placeholder="Descreva o que esta automação faz..."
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
                className="px-6 py-2.5 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-lg hover:from-violet-600 hover:to-purple-600 transition-all shadow-lg flex items-center"
              >
                {editingId ? <Edit2 className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                {editingId ? 'Salvar' : 'Criar'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Lista de Automações */}
      {tasks.length === 0 ? (
        <Card>
          <div className="text-center py-16">
            <div className="p-6 rounded-full bg-violet-500/10 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <Bot className="h-12 w-12 text-violet-400/50" />
            </div>
            <p className="text-blue-300/70 text-lg">Nenhuma automação cadastrada</p>
            <p className="text-blue-300/50 text-sm mt-2">Clique em "Nova Automação" para começar</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="glass-dark rounded-xl p-5 border border-white/10 hover:border-violet-500/30 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-violet-500/20">
                    <Bot className="h-5 w-5 text-violet-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{task.nome}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusIcon(task.status)}
                      <span className="text-xs text-blue-300/70 capitalize">{task.status}</span>
                    </div>
                  </div>
                </div>
                {canEdit() && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(task)}
                      className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-400 transition-colors"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-sm text-blue-200/70 line-clamp-2 mb-4">{task.descricao}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getTipoColor(task.tipo)}`}>
                  {getTipoLabel(task.tipo)}
                </span>
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-slate-500/20 text-slate-300 border border-slate-500/30">
                  {getFrequenciaLabel(task.frequencia)}
                </span>
                {task.horarioExecucao && (
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    <Clock className="h-3 w-3 inline mr-1" />
                    {task.horarioExecucao}
                  </span>
                )}
              </div>

              {task.ultimaExecucao && (
                <p className="text-xs text-blue-300/50 mb-4">
                  Última execução: {format(new Date(task.ultimaExecucao), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                </p>
              )}

              <div className="pt-4 border-t border-white/10 flex gap-2">
                <button
                  onClick={() => toggleStatus(task.id)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    task.status === 'ativo'
                      ? 'bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30'
                      : 'bg-green-500/20 text-green-300 hover:bg-green-500/30'
                  }`}
                  disabled={task.status === 'executando'}
                >
                  {task.status === 'ativo' ? (
                    <><Pause className="h-4 w-4 inline mr-1" /> Pausar</>
                  ) : (
                    <><Play className="h-4 w-4 inline mr-1" /> Ativar</>
                  )}
                </button>
                <button
                  onClick={() => executarTask(task.id)}
                  className="flex-1 py-2 rounded-lg text-sm font-medium bg-violet-500/20 text-violet-300 hover:bg-violet-500/30 transition-all"
                  disabled={task.status === 'executando'}
                >
                  {task.status === 'executando' ? (
                    <><Clock className="h-4 w-4 inline mr-1 animate-spin" /> Executando...</>
                  ) : (
                    <><Play className="h-4 w-4 inline mr-1" /> Executar</>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RPAPage;


