import { useState } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Users, User, Phone, Mail, Plus, X, FileText, Calendar, Award, Medal, Star, Clock, Truck, Route, TrendingUp, Edit2, Trash2 } from 'lucide-react';
import { Equipe } from '../types';
import { format } from 'date-fns';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';

// Linha conectora vertical
const VerticalLine = ({ height = 'h-8' }: { height?: string }) => (
  <div className={`w-0.5 ${height} bg-gradient-to-b from-cyan-500/50 to-blue-500/50 mx-auto`} />
);

// Linha horizontal completa
const HorizontalLine = () => (
  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
);

const Organograma = () => {
  const { equipe, motoristas, veiculos, addEquipe, updateEquipe, deleteEquipe, setMotoristas } = useApp();
  const { canEdit } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'organograma' | 'lista'>('organograma');
  const [formData, setFormData] = useState({
    nome: '',
    cargo: 'motorista' as 'gestor' | 'assistente' | 'motorista',
    foto: '',
    telefone: '',
    email: '',
    supervisorId: '',
    cnh: '',
    categoriaCNH: 'B',
    tempoEmpresa: '',
    numeroCadastro: '',
    quantidadeMultas: 0,
    funcao: '',
    dataAdmissao: format(new Date(), 'yyyy-MM-dd'),
    selo: '',
    melhorFuncionario: false,
    escala: '5x2',
    horarioTrabalho: '',
    veiculoAtual: '',
    rotas: [] as string[],
  });

  const gestores = equipe.filter(e => e.cargo === 'gestor');
  const assistentes = equipe.filter(e => e.cargo === 'assistente');
  const motoristasEquipe = equipe.filter(e => e.cargo === 'motorista');

  const formatTempoEmpresa = (meses: number) => {
    const anos = Math.floor(meses / 12);
    const mesesRestantes = meses % 12;
    if (anos === 0) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
    if (mesesRestantes === 0) return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
    return `${anos}a ${mesesRestantes}m`;
  };

  const getCargoLabel = (cargo: string) => {
    const labels = {
      gestor: 'Gestor de Logística',
      assistente: 'Assistente de Logística',
      motorista: 'Motorista',
    };
    return labels[cargo as keyof typeof labels] || cargo;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const equipeData: Equipe = {
      id: editingId || `equipe_${Date.now()}`,
      nome: formData.nome,
      cargo: formData.cargo,
      foto: formData.foto,
      telefone: formData.telefone,
      email: formData.email,
      supervisorId: formData.supervisorId || undefined,
      cnh: formData.cnh || undefined,
      categoriaCNH: formData.categoriaCNH || undefined,
      tempoEmpresa: formData.tempoEmpresa ? parseInt(formData.tempoEmpresa) : undefined,
      numeroCadastro: formData.numeroCadastro || undefined,
      quantidadeMultas: formData.quantidadeMultas,
      funcao: formData.funcao || undefined,
      dataAdmissao: new Date(formData.dataAdmissao),
      selo: formData.selo ? formData.selo as 'ouro' | 'prata' | 'bronze' : undefined,
      melhorFuncionario: formData.melhorFuncionario,
      escala: formData.escala || undefined,
      horarioTrabalho: formData.horarioTrabalho || undefined,
      veiculoAtual: formData.veiculoAtual || undefined,
      rotas: formData.rotas.filter(r => r.trim() !== ''),
    };

    if (editingId) {
      updateEquipe(editingId, equipeData);
      if (formData.cargo === 'motorista') {
        const motoristaIndex = motoristas.findIndex(m => m.id === editingId);
        if (motoristaIndex >= 0) {
          const updatedMotoristas = [...motoristas];
          updatedMotoristas[motoristaIndex] = {
            id: equipeData.id,
            nome: equipeData.nome,
            foto: equipeData.foto,
            cnh: equipeData.cnh || '',
            categoriaCNH: equipeData.categoriaCNH || 'B',
            selo: equipeData.selo,
            melhorFuncionario: equipeData.melhorFuncionario,
            escala: equipeData.escala || '5x2',
            multas: equipeData.quantidadeMultas || 0,
            rotas: equipeData.rotas || [],
            horarioTrabalho: equipeData.horarioTrabalho || '',
            veiculoAtual: equipeData.veiculoAtual,
            telefone: equipeData.telefone,
          };
          setMotoristas(updatedMotoristas);
        }
      }
    } else {
      addEquipe(equipeData);
      if (formData.cargo === 'motorista') {
        setMotoristas([...motoristas, {
          id: equipeData.id,
          nome: equipeData.nome,
          foto: equipeData.foto,
          cnh: equipeData.cnh || '',
          categoriaCNH: equipeData.categoriaCNH || 'B',
          selo: equipeData.selo,
          melhorFuncionario: equipeData.melhorFuncionario,
          escala: equipeData.escala || '5x2',
          multas: equipeData.quantidadeMultas || 0,
          rotas: equipeData.rotas || [],
          horarioTrabalho: equipeData.horarioTrabalho || '',
          veiculoAtual: equipeData.veiculoAtual,
          telefone: equipeData.telefone,
        }]);
      }
    }

    resetForm();
  };

  const resetForm = () => {
    setEditingId(null);
    setShowForm(false);
    setFormData({
      nome: '',
      cargo: 'motorista',
      foto: '',
      telefone: '',
      email: '',
      supervisorId: '',
      cnh: '',
      categoriaCNH: 'B',
      tempoEmpresa: '',
      numeroCadastro: '',
      quantidadeMultas: 0,
      funcao: '',
      dataAdmissao: format(new Date(), 'yyyy-MM-dd'),
      selo: '',
      melhorFuncionario: false,
      escala: '5x2',
      horarioTrabalho: '',
      veiculoAtual: '',
      rotas: [],
    });
  };

  const handleEdit = (membro: Equipe) => {
    setEditingId(membro.id);
    setFormData({
      nome: membro.nome,
      cargo: membro.cargo,
      foto: membro.foto || '',
      telefone: membro.telefone || '',
      email: membro.email || '',
      supervisorId: membro.supervisorId || '',
      cnh: membro.cnh || '',
      categoriaCNH: membro.categoriaCNH || 'B',
      tempoEmpresa: membro.tempoEmpresa?.toString() || '',
      numeroCadastro: membro.numeroCadastro || '',
      quantidadeMultas: membro.quantidadeMultas || 0,
      funcao: membro.funcao || '',
      dataAdmissao: membro.dataAdmissao ? format(new Date(membro.dataAdmissao), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
      selo: membro.selo || '',
      melhorFuncionario: membro.melhorFuncionario || false,
      escala: membro.escala || '5x2',
      horarioTrabalho: membro.horarioTrabalho || '',
      veiculoAtual: membro.veiculoAtual || '',
      rotas: membro.rotas || [],
    });
    setShowForm(true);
  };

  const handleDelete = (id: string, cargo: string) => {
    if (confirm('Tem certeza que deseja excluir este membro?')) {
      deleteEquipe(id);
      if (cargo === 'motorista') {
        setMotoristas(motoristas.filter(m => m.id !== id));
      }
    }
  };

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Nome', key: 'nome', width: 25 },
      { header: 'Cargo', key: 'cargo', width: 15 },
      { header: 'Função', key: 'funcao', width: 20 },
      { header: 'CNH', key: 'cnh', width: 15 },
      { header: 'Categoria CNH', key: 'categoriaCNH', width: 12 },
      { header: 'Número Cadastro', key: 'numeroCadastro', width: 15 },
      { header: 'Tempo Empresa (meses)', key: 'tempoEmpresa', width: 18 },
      { header: 'Multas', key: 'quantidadeMultas', width: 10 },
      { header: 'Telefone', key: 'telefone', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
    ];

    const data = equipe.map(e => ({
      nome: e.nome,
      cargo: getCargoLabel(e.cargo),
      funcao: e.funcao || 'N/A',
      cnh: e.cnh || 'N/A',
      categoriaCNH: e.categoriaCNH || 'N/A',
      numeroCadastro: e.numeroCadastro || 'N/A',
      tempoEmpresa: e.tempoEmpresa || 0,
      quantidadeMultas: e.quantidadeMultas || 0,
      telefone: e.telefone || 'N/A',
      email: e.email || 'N/A',
    }));

    exportToExcel([{ name: 'Efetivo', data, columns }], 'Efetivo_Equipe');
  };

  // Componente de Card do Membro
  const MemberCard = ({ membro, color }: { membro: Equipe; color: 'green' | 'cyan' | 'blue' }) => {
    const colorClasses = {
      green: 'from-emerald-500 to-emerald-600 border-emerald-400',
      cyan: 'from-cyan-500 to-blue-500 border-cyan-400',
      blue: 'from-blue-600 to-blue-700 border-blue-500',
    };
    const veiculo = veiculos.find(v => v.id === membro.veiculoAtual);

    return (
      <div className={`bg-gradient-to-r ${colorClasses[color]} rounded-lg shadow-lg border-2 p-4 min-w-[200px] hover:scale-105 transition-all duration-300`}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              {membro.foto ? (
                <img src={membro.foto} alt={membro.nome} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <User className="h-6 w-6 text-white" />
              )}
            </div>
            {membro.melhorFuncionario && (
              <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-0.5">
                <Star className="h-3 w-3 text-white" />
              </div>
            )}
            {membro.selo && (
              <div className="absolute -bottom-1 -right-1">
                {membro.selo === 'ouro' && <Award className="h-4 w-4 text-yellow-300" />}
                {membro.selo === 'prata' && <Medal className="h-4 w-4 text-gray-300" />}
                {membro.selo === 'bronze' && <Medal className="h-4 w-4 text-orange-400" />}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-white text-sm truncate">{membro.nome}</p>
            <p className="text-white/80 text-xs">{getCargoLabel(membro.cargo)}</p>
            {membro.funcao && <p className="text-white/60 text-xs truncate">{membro.funcao}</p>}
          </div>
          {canEdit() && (
            <div className="flex flex-col gap-1">
              <button onClick={() => handleEdit(membro)} className="p-1 rounded hover:bg-white/20 text-white/80">
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => handleDelete(membro.id, membro.cargo)} className="p-1 rounded hover:bg-red-500/50 text-white/80">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
        <div className="mt-2 pt-2 border-t border-white/20 grid grid-cols-2 gap-1 text-xs text-white/70">
          {membro.telefone && <p className="truncate"><Phone className="h-3 w-3 inline mr-1" />{membro.telefone}</p>}
          {membro.email && <p className="truncate"><Mail className="h-3 w-3 inline mr-1" />{membro.email}</p>}
          {veiculo && <p className="truncate"><Truck className="h-3 w-3 inline mr-1" />{veiculo.placa}</p>}
          {membro.tempoEmpresa && <p><Calendar className="h-3 w-3 inline mr-1" />{formatTempoEmpresa(membro.tempoEmpresa)}</p>}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Efetivo Operacional</h1>
          <p className="mt-2 text-sm text-secondary">
            Estrutura organizacional da equipe de logística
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
              Cadastrar Efetivo
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('organograma')}
          className={`px-4 py-2 rounded-lg transition-all duration-300 ${
            activeTab === 'organograma'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
              : 'text-blue-300 hover:text-white hover:bg-blue-500/20 border border-blue-500/30'
          }`}
        >
          Organograma
        </button>
        <button
          onClick={() => setActiveTab('lista')}
          className={`px-4 py-2 rounded-lg transition-all duration-300 ${
            activeTab === 'lista'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
              : 'text-blue-300 hover:text-white hover:bg-blue-500/20 border border-blue-500/30'
          }`}
        >
          Lista Detalhada
        </button>
      </div>

      {/* Formulário */}
      {showForm && canEdit() && (
        <Card title={editingId ? "Editar Membro da Equipe" : "Cadastrar Membro da Equipe"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="form-input"
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <label className="form-label">Cargo</label>
                <select
                  required
                  value={formData.cargo}
                  onChange={(e) => setFormData({ ...formData, cargo: e.target.value as 'gestor' | 'assistente' | 'motorista' })}
                  className="form-select"
                >
                  <option value="gestor">Gestor de Logística</option>
                  <option value="assistente">Assistente de Logística</option>
                  <option value="motorista">Motorista</option>
                </select>
              </div>
              <div>
                <label className="form-label">Função/Setor</label>
                <input
                  type="text"
                  value={formData.funcao}
                  onChange={(e) => setFormData({ ...formData, funcao: e.target.value })}
                  className="form-input"
                  placeholder="Ex: Coordenador de Frotas, Analista de Rotas"
                />
              </div>
              <div>
                <label className="form-label">Número de Cadastro</label>
                <input
                  type="text"
                  value={formData.numeroCadastro}
                  onChange={(e) => setFormData({ ...formData, numeroCadastro: e.target.value })}
                  className="form-input"
                  placeholder="Número de cadastro na empresa"
                />
              </div>
              <div>
                <label className="form-label">CNH</label>
                <input
                  type="text"
                  value={formData.cnh}
                  onChange={(e) => setFormData({ ...formData, cnh: e.target.value })}
                  className="form-input"
                  placeholder="Número da CNH"
                />
              </div>
              <div>
                <label className="form-label">Categoria CNH</label>
                <select
                  value={formData.categoriaCNH}
                  onChange={(e) => setFormData({ ...formData, categoriaCNH: e.target.value })}
                  className="form-select"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                  <option value="E">E</option>
                </select>
              </div>
              <div>
                <label className="form-label">Tempo de Empresa (meses)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.tempoEmpresa}
                  onChange={(e) => setFormData({ ...formData, tempoEmpresa: e.target.value })}
                  className="form-input"
                  placeholder="Ex: 24"
                />
              </div>
              <div>
                <label className="form-label">Data de Admissão</label>
                <input
                  type="date"
                  value={formData.dataAdmissao}
                  onChange={(e) => setFormData({ ...formData, dataAdmissao: e.target.value })}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Quantidade de Multas</label>
                <input
                  type="number"
                  min="0"
                  value={formData.quantidadeMultas}
                  onChange={(e) => setFormData({ ...formData, quantidadeMultas: parseInt(e.target.value) || 0 })}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Telefone</label>
                <input
                  type="tel"
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  className="form-input"
                  placeholder="(00) 00000-0000"
                />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="form-input"
                  placeholder="email@exemplo.com"
                />
              </div>
              {formData.cargo === 'motorista' && (
                <>
                  <div>
                    <label className="form-label">Selo</label>
                    <select
                      value={formData.selo}
                      onChange={(e) => setFormData({ ...formData, selo: e.target.value })}
                      className="form-select"
                    >
                      <option value="">Nenhum</option>
                      <option value="ouro">Ouro</option>
                      <option value="prata">Prata</option>
                      <option value="bronze">Bronze</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Escala</label>
                    <select
                      value={formData.escala}
                      onChange={(e) => setFormData({ ...formData, escala: e.target.value })}
                      className="form-select"
                    >
                      <option value="12x36">12x36</option>
                      <option value="6x1">6x1</option>
                      <option value="5x2">5x2</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Horário de Trabalho</label>
                    <input
                      type="text"
                      value={formData.horarioTrabalho}
                      onChange={(e) => setFormData({ ...formData, horarioTrabalho: e.target.value })}
                      className="form-input"
                      placeholder="Ex: 08:00 às 18:00"
                    />
                  </div>
                  <div>
                    <label className="form-label">Veículo Atual</label>
                    <select
                      value={formData.veiculoAtual}
                      onChange={(e) => setFormData({ ...formData, veiculoAtual: e.target.value })}
                      className="form-select"
                    >
                      <option value="">Nenhum</option>
                      {veiculos.map(v => (
                        <option key={v.id} value={v.id}>{v.modelo} - {v.placa}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="form-label">Supervisor</label>
                <select
                  value={formData.supervisorId}
                  onChange={(e) => setFormData({ ...formData, supervisorId: e.target.value })}
                  className="form-select"
                >
                  <option value="">Nenhum</option>
                  {gestores.map(g => (
                    <option key={g.id} value={g.id}>{g.nome}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">URL da Foto</label>
                <input
                  type="url"
                  value={formData.foto}
                  onChange={(e) => setFormData({ ...formData, foto: e.target.value })}
                  className="form-input"
                  placeholder="https://..."
                />
              </div>
              <div className="md:col-span-2">
                <label className="form-label">Melhor Funcionário</label>
                <div className="mt-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.melhorFuncionario}
                      onChange={(e) => setFormData({ ...formData, melhorFuncionario: e.target.checked })}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-secondary">Marcar como melhor funcionário</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 border border-white/30 rounded-lg text-secondary hover:bg-white/10 hover:border-white/50 transition-all duration-300 flex items-center"
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center"
              >
                {editingId ? <Edit2 className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                {editingId ? 'Salvar' : 'Cadastrar'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Organograma Visual */}
      {activeTab === 'organograma' && (
        <Card title="Estrutura Organizacional" glow>
          <div className="py-8 overflow-x-auto">
            <div className="min-w-[600px]">
              
              {/* Nível 1 - Motoristas (Topo) */}
              <div className="text-center mb-2">
                <span className="text-emerald-400 font-semibold text-sm uppercase tracking-wide">Motoristas - Efetivo Operacional</span>
                <span className="ml-2 bg-yellow-500 text-yellow-900 text-xs font-bold rounded-full px-2 py-0.5">{motoristasEquipe.length}</span>
              </div>
              
              {motoristasEquipe.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-4 py-4">
                  {motoristasEquipe.map((membro) => (
                    <MemberCard key={membro.id} membro={membro} color="green" />
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-secondary">
                  <p>Nenhum motorista cadastrado</p>
                </div>
              )}

              <HorizontalLine />
              <VerticalLine height="h-10" />

              {/* Nível 2 - Assistente de Logística */}
              <div className="text-center mb-2">
                <span className="text-cyan-400 font-semibold text-sm uppercase tracking-wide">Assistente de Logística - Liderança Operacional</span>
                <span className="ml-2 bg-yellow-500 text-yellow-900 text-xs font-bold rounded-full px-2 py-0.5">{assistentes.length}</span>
              </div>

              {assistentes.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-4 py-4">
                  {assistentes.map((membro) => (
                    <MemberCard key={membro.id} membro={membro} color="cyan" />
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-secondary">
                  <p>Nenhum assistente cadastrado</p>
                </div>
              )}

              <HorizontalLine />
              <VerticalLine height="h-10" />

              {/* Nível 3 - Gestor de Logística */}
              <div className="text-center mb-2">
                <span className="text-blue-400 font-semibold text-sm uppercase tracking-wide">Gestor de Logística - Gestão Estratégica</span>
                <span className="ml-2 bg-yellow-500 text-yellow-900 text-xs font-bold rounded-full px-2 py-0.5">{gestores.length}</span>
              </div>

              {gestores.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-4 py-4">
                  {gestores.map((membro) => (
                    <MemberCard key={membro.id} membro={membro} color="blue" />
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-secondary">
                  <p>Nenhum gestor cadastrado</p>
                </div>
              )}

              {/* Legenda */}
              <div className="mt-12 flex justify-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gradient-to-r from-emerald-400 to-emerald-500" />
                  <span className="text-secondary">Motoristas</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gradient-to-r from-cyan-500 to-blue-500" />
                  <span className="text-secondary">Assistente de Logística</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gradient-to-r from-blue-600 to-blue-700" />
                  <span className="text-secondary">Gestor de Logística</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Lista Detalhada */}
      {activeTab === 'lista' && (
        <div className="space-y-6">
          {/* Gestores */}
          {gestores.length > 0 && (
            <Card title="Gestor de Logística" glow>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {gestores.map((membro) => (
                  <MemberCard key={membro.id} membro={membro} color="blue" />
                ))}
              </div>
            </Card>
          )}

          {/* Assistentes */}
          {assistentes.length > 0 && (
            <Card title="Assistentes de Logística" glow>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assistentes.map((membro) => (
                  <MemberCard key={membro.id} membro={membro} color="cyan" />
                ))}
              </div>
            </Card>
          )}

          {/* Motoristas */}
          {motoristasEquipe.length > 0 && (
            <Card title={`Motoristas (${motoristasEquipe.length})`} glow>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {motoristasEquipe.map((membro) => (
                  <MemberCard key={membro.id} membro={membro} color="green" />
                ))}
              </div>
            </Card>
          )}

          {equipe.length === 0 && (
            <Card>
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-muted mx-auto mb-4" />
                <p className="text-secondary">Nenhum membro da equipe cadastrado</p>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default Organograma;
