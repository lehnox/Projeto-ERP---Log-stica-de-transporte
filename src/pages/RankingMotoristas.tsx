import { useState } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Trophy, Award, Medal, Star, Clock, Truck, FileText, Route, Plus, X } from 'lucide-react';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';
import { Motorista } from '../types';

const RankingMotoristas = () => {
  const { motoristas, veiculos, manutencoes, addMotorista } = useApp();
  const { canEdit } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    cnh: '',
    categoriaCNH: 'B',
    telefone: '',
    selo: '',
    melhorFuncionario: false,
    escala: '5x2',
    multas: 0,
    horarioTrabalho: '',
    veiculoAtual: '',
    rotas: [] as string[],
    foto: '',
  });

  const motoristasComScore = motoristas.map(motorista => {
    const manutencoesMotorista = manutencoes.filter(m => m.motoristaId === motorista.id);
    const score = 1000 - (motorista.multas * 50) - (manutencoesMotorista.length * 20);
    
    return {
      ...motorista,
      score: Math.max(0, score),
      manutencoesCount: manutencoesMotorista.length,
    };
  });

  const ordenados = [...motoristasComScore].sort((a, b) => b.score - a.score);
  const top3 = ordenados.slice(0, 3);

  const getSeloIcon = (selo?: string | null) => {
    if (selo === 'ouro') return <Award className="h-6 w-6 text-yellow-500" />;
    if (selo === 'prata') return <Medal className="h-6 w-6 text-gray-400" />;
    if (selo === 'bronze') return <Medal className="h-6 w-6 text-orange-500" />;
    return null;
  };

  const getSeloBadge = (selo?: string | null) => {
    if (selo === 'ouro') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    if (selo === 'prata') return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    if (selo === 'bronze') return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    return '';
  };

  const getEscalaLabel = (escala: string) => {
    const escalas: Record<string, string> = {
      '12x36': '12x36 (12 horas trabalhadas, 36 horas de descanso)',
      '6x1': '6x1 (6 dias trabalhados, 1 dia de descanso)',
      '5x2': '5x2 (5 dias trabalhados, 2 dias de descanso)',
    };
    return escalas[escala] || escala;
  };

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Posição', key: 'posicao', width: 10 },
      { header: 'Nome', key: 'nome', width: 25 },
      { header: 'CNH', key: 'cnh', width: 15 },
      { header: 'Categoria', key: 'categoriaCNH', width: 12 },
      { header: 'Selo', key: 'selo', width: 10 },
      { header: 'Melhor Funcionário', key: 'melhorFuncionario', width: 15 },
      { header: 'Escala', key: 'escala', width: 12 },
      { header: 'Multas', key: 'multas', width: 10 },
      { header: 'Manutenções', key: 'manutencoesCount', width: 12 },
      { header: 'Score', key: 'score', width: 12 },
      { header: 'Telefone', key: 'telefone', width: 15 },
      { header: 'Veículo Atual', key: 'veiculoAtual', width: 20 },
    ];

    const data = ordenados.map((m, index) => {
      const veiculo = veiculos.find(v => v.id === m.veiculoAtual);
      return {
        posicao: `${index + 1}º`,
        nome: m.nome,
        cnh: m.cnh,
        categoriaCNH: m.categoriaCNH,
        selo: m.selo || 'N/A',
        melhorFuncionario: m.melhorFuncionario ? 'Sim' : 'Não',
        escala: m.escala,
        multas: m.multas,
        manutencoesCount: m.manutencoesCount,
        score: m.score.toFixed(0),
        telefone: m.telefone || 'N/A',
        veiculoAtual: veiculo ? `${veiculo.modelo} - ${veiculo.placa}` : 'N/A',
      };
    });

    exportToExcel([{ name: 'Ranking Motoristas', data, columns }], 'Ranking_Motoristas');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Ranking de Motoristas</h1>
          <p className="mt-2 text-sm text-blue-300/70">
            Desempenho e informações detalhadas dos motoristas
          </p>
        </div>
        <ExportButton onClick={handleExport} />
      </div>

      {/* Top 3 */}
      {top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {top3.map((motorista, index) => {
        return (
              <Card key={motorista.id} className={`relative overflow-hidden ${
                index === 0 ? 'ring-2 ring-yellow-400' : ''
              }`}>
                {index === 0 && (
                  <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 px-3 py-1 text-xs font-bold">
                    🏆 #1
                  </div>
                )}
                <div className="text-center">
                  <div className="relative inline-block mb-4">
                    {motorista.foto ? (
                      <img
                        src={motorista.foto}
                        alt={motorista.nome}
                        className="w-24 h-24 rounded-full object-cover border-4 border-blue-500/30"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-blue-900/50 flex items-center justify-center border-4 border-blue-500/30">
                        <span className="text-2xl font-bold text-blue-300">
                          {motorista.nome.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    {motorista.melhorFuncionario && (
                      <div className="absolute -bottom-1 -right-1 bg-yellow-500 rounded-full p-1">
                        <Star className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">{motorista.nome}</h3>
                  {motorista.selo && (
                    <div className="flex items-center justify-center mb-2">
                      {getSeloIcon(motorista.selo)}
                    </div>
                  )}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-center text-sm text-blue-300/70">
                      <FileText className="h-4 w-4 mr-1" />
                      CNH: {motorista.cnh} - {motorista.categoriaCNH}
                    </div>
                    <div className="flex items-center justify-center text-sm text-green-400">
                      <Trophy className="h-4 w-4 mr-1" />
                      Score: {motorista.score}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Cards Detalhados */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {ordenados.map((motorista) => {
          const veiculo = veiculos.find(v => v.id === motorista.veiculoAtual);
          return (
            <Card key={motorista.id} className="hover:shadow-lg transition-shadow">
              <div className="flex space-x-4">
                <div className="flex-shrink-0">
                  {motorista.foto ? (
                    <img
                      src={motorista.foto}
                      alt={motorista.nome}
                      className="w-20 h-20 rounded-full object-cover border-2 border-blue-500/30"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-blue-900/50 flex items-center justify-center border-2 border-blue-500/30">
                      <span className="text-xl font-bold text-blue-300">
                        {motorista.nome.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  {motorista.melhorFuncionario && (
                    <div className="mt-2 flex justify-center">
                      <div className="bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center">
                        <Star className="h-3 w-3 mr-1" />
                        Melhor
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">{motorista.nome}</h3>
                      <div className="flex items-center space-x-2 mt-1">
                        {motorista.selo && (
                          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeloBadge(motorista.selo)}`}>
                            {motorista.selo.toUpperCase()}
                          </span>
                        )}
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500/20 text-blue-300">
                          {motorista.categoriaCNH}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-sm text-green-400">
                        <Trophy className="h-4 w-4 mr-1" />
                        <span className="font-semibold">{motorista.score}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center text-blue-300/70">
                      <FileText className="h-4 w-4 mr-2 text-blue-400/50" />
                      <span>CNH: {motorista.cnh}</span>
                    </div>
                    <div className="flex items-center text-blue-300/70">
                      <Clock className="h-4 w-4 mr-2 text-blue-400/50" />
                      <span>{motorista.horarioTrabalho || 'N/A'}</span>
                    </div>
                    <div className="flex items-center text-blue-300/70">
                      <Truck className="h-4 w-4 mr-2 text-blue-400/50" />
                      <span>{veiculo ? `${veiculo.modelo} - ${veiculo.placa}` : 'Sem veículo'}</span>
                    </div>
                    <div className="flex items-center text-blue-300/70">
                      <FileText className="h-4 w-4 mr-2 text-blue-400/50" />
                      <span>{motorista.multas} multas</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-blue-500/20">
                    <div className="flex items-center text-sm text-blue-300/70 mb-2">
                      <span className="font-medium mr-2 text-white">Escala:</span>
                      <span>{getEscalaLabel(motorista.escala)}</span>
                    </div>
                    {motorista.rotas.length > 0 && (
                      <div className="mt-2">
                        <div className="flex items-center text-sm text-blue-300/70 mb-1">
                          <Route className="h-4 w-4 mr-2 text-blue-400/50" />
                          <span className="font-medium text-white">Rotas:</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {motorista.rotas.slice(0, 3).map((rota, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 text-xs bg-blue-500/20 text-blue-300 rounded"
                            >
                              {rota}
                            </span>
                          ))}
                          {motorista.rotas.length > 3 && (
                            <span className="px-2 py-1 text-xs bg-blue-500/10 text-blue-400 rounded">
                              +{motorista.rotas.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-blue-500/20">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-red-500/10 p-2 rounded border border-red-500/20">
                        <div className="text-blue-300/60">Manutenções</div>
                        <div className="text-lg font-bold text-red-400">{motorista.manutencoesCount}</div>
                      </div>
                      <div className="bg-amber-500/10 p-2 rounded border border-amber-500/20">
                        <div className="text-blue-300/60">Multas</div>
                        <div className="text-lg font-bold text-amber-400">{motorista.multas}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {ordenados.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <Trophy className="h-12 w-12 text-blue-300/50 mx-auto mb-4" />
            <p className="text-blue-300/70">Nenhum motorista cadastrado</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default RankingMotoristas;
