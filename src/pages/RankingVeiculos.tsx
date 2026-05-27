import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { calcularRankingVeiculo, calcularKML, calcularGastoCombustivel, calcularGastoManutencao } from '../utils/calculations';
import { Trophy, TrendingUp, AlertCircle } from 'lucide-react';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';

const RankingVeiculos = () => {
  const { veiculos, abastecimentos, manutencoes } = useApp();

  const veiculosComRanking = veiculos.map(veiculo => {
    const kml = calcularKML(abastecimentos, veiculo.id);
    const gastoCombustivel = calcularGastoCombustivel(abastecimentos, veiculo.id);
    const gastoManutencao = calcularGastoManutencao(manutencoes, veiculo.id);
    const score = calcularRankingVeiculo(veiculo, abastecimentos, manutencoes);
    const manutencoesCount = manutencoes.filter(m => m.veiculoId === veiculo.id).length;
    const revisoesEmDia = manutencoes.filter(
      m => m.veiculoId === veiculo.id && m.tipo === 'revisao'
    ).length;

    return {
      ...veiculo,
      score,
      kml: kml.mensal,
      gastoCombustivel: gastoCombustivel.mensal,
      gastoManutencao,
      manutencoesCount,
      revisoesEmDia,
    };
  });

  const ordenados = [...veiculosComRanking].sort((a, b) => b.score - a.score);
  const melhores = ordenados.slice(0, 3);
  const piores = ordenados.slice(-3).reverse();

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Posição', key: 'posicao', width: 10 },
      { header: 'Veículo', key: 'veiculo', width: 25 },
      { header: 'Placa', key: 'placa', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'KM/L Mensal', key: 'kml', width: 15 },
      { header: 'Gasto Combustível (R$)', key: 'gastoCombustivel', width: 20 },
      { header: 'Gasto Manutenção (R$)', key: 'gastoManutencao', width: 20 },
      { header: 'Manutenções', key: 'manutencoesCount', width: 12 },
      { header: 'Revisões', key: 'revisoesEmDia', width: 12 },
      { header: 'Score', key: 'score', width: 12 },
    ];

    const data = ordenados.map((v, index) => ({
      posicao: `${index + 1}º`,
      veiculo: v.modelo,
      placa: v.placa,
      status: v.status,
      kml: v.kml.toFixed(2),
      gastoCombustivel: v.gastoCombustivel.toFixed(2),
      gastoManutencao: v.gastoManutencao.toFixed(2),
      manutencoesCount: v.manutencoesCount,
      revisoesEmDia: v.revisoesEmDia,
      score: v.score.toFixed(0),
    }));

    exportToExcel([{ name: 'Ranking Veículos', data, columns }], 'Ranking_Veiculos');
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      ativo: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Ativo' },
      manutencao: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Manutenção' },
      inativo: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Inativo' },
    };
    const s = statusMap[status as keyof typeof statusMap] || statusMap.ativo;
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${s.bg} ${s.text}`}>
        {s.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Ranking de Veículos</h1>
          <p className="mt-2 text-sm text-blue-300/70">
            Melhores e piores veículos baseado em gastos, quebras e revisões
          </p>
        </div>
        <ExportButton onClick={handleExport} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="🏆 Melhores Veículos">
          <div className="space-y-4">
            {melhores.map((veiculo, index) => (
              <div
                key={veiculo.id}
                className="flex items-center justify-between p-4 rounded-lg hover:bg-blue-500/10 transition-colors border border-blue-500/20"
                style={{ background: 'rgba(15, 30, 55, 0.5)' }}
              >
                <div className="flex items-center space-x-4">
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                    index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-600'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-white">
                      {veiculo.modelo} - {veiculo.placa}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      {getStatusBadge(veiculo.status)}
                      <span className="text-xs text-blue-300/70">
                        KM/L: {veiculo.kml.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-400">
                    Score: {veiculo.score.toFixed(0)}
                  </p>
                  <p className="text-xs text-blue-300/60">
                    {veiculo.revisoesEmDia} revisões
                  </p>
                </div>
              </div>
            ))}
            {melhores.length === 0 && (
              <p className="text-center text-blue-300/60 py-4">Nenhum veículo cadastrado</p>
            )}
          </div>
        </Card>

        <Card title="⚠️ Piores Veículos">
          <div className="space-y-4">
            {piores.map((veiculo, index) => (
              <div
                key={veiculo.id}
                className="flex items-center justify-between p-4 rounded-lg hover:bg-red-500/10 transition-colors border border-red-500/30"
                style={{ background: 'rgba(239, 68, 68, 0.1)' }}
              >
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-white bg-red-500">
                    {piores.length - index}
                  </div>
                  <div>
                    <p className="font-semibold text-white">
                      {veiculo.modelo} - {veiculo.placa}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      {getStatusBadge(veiculo.status)}
                      <span className="text-xs text-blue-300/70">
                        KM/L: {veiculo.kml.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-red-400">
                    Score: {veiculo.score.toFixed(0)}
                  </p>
                  <p className="text-xs text-blue-300/60">
                    {veiculo.manutencoesCount} manutenções
                  </p>
                </div>
              </div>
            ))}
            {piores.length === 0 && (
              <p className="text-center text-blue-300/60 py-4">Nenhum veículo cadastrado</p>
            )}
          </div>
        </Card>
      </div>

      <Card title="Ranking Completo">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-blue-500/20">
            <thead>
              <tr style={{ background: 'rgba(15, 30, 55, 0.8)' }}>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  Posição
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  Veículo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  KM/L Mensal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  Gasto Combustível
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  Gasto Manutenção
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  Manutenções
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  Revisões
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                  Score
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/20">
              {ordenados.map((veiculo, index) => (
                <tr 
                  key={veiculo.id} 
                  className={`hover:bg-blue-500/10 transition-colors ${index < 3 ? 'bg-green-500/10' : ''}`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {index === 0 && <Trophy className="h-5 w-5 text-yellow-500 mr-2" />}
                      <span className="text-sm font-medium text-white">{index + 1}º</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">
                      {veiculo.modelo}
                    </div>
                    <div className="text-sm text-blue-300/60">{veiculo.placa}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(veiculo.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {veiculo.kml > 0 ? (
                        <>
                          <TrendingUp className="h-4 w-4 text-green-400 mr-1" />
                          <span className="text-sm text-white">{veiculo.kml.toFixed(2)}</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4 text-blue-300/50 mr-1" />
                          <span className="text-sm text-blue-300/50">N/A</span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    R$ {veiculo.gastoCombustivel.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    R$ {veiculo.gastoManutencao.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {veiculo.manutencoesCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {veiculo.revisoesEmDia}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-semibold ${
                      index < 3 ? 'text-green-400' : index >= ordenados.length - 3 ? 'text-red-400' : 'text-blue-300'
                    }`}>
                      {veiculo.score.toFixed(0)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {ordenados.length === 0 && (
            <div className="text-center py-12">
              <Trophy className="h-12 w-12 text-blue-300/50 mx-auto mb-4" />
              <p className="text-blue-300/70">Nenhum veículo cadastrado</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default RankingVeiculos;
