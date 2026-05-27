import { useState } from 'react';
import RankingVeiculos from './RankingVeiculos';
import RankingMotoristas from './RankingMotoristas';
import { Trophy } from 'lucide-react';

const Rankings = () => {
  const [activeTab, setActiveTab] = useState<'veiculos' | 'motoristas' | 'ambos'>('ambos');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <Trophy className="h-8 w-8 mr-3 text-yellow-400" />
            Rankings
          </h1>
          <p className="mt-2 text-sm text-blue-300/70">
            Comparação de desempenho de veículos e motoristas
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('veiculos')}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === 'veiculos'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                : 'text-blue-300 hover:text-white hover:bg-blue-500/20 border border-blue-500/30'
            }`}
          >
            Veículos
          </button>
          <button
            onClick={() => setActiveTab('motoristas')}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === 'motoristas'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                : 'text-blue-300 hover:text-white hover:bg-blue-500/20 border border-blue-500/30'
            }`}
          >
            Motoristas
          </button>
          <button
            onClick={() => setActiveTab('ambos')}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === 'ambos'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                : 'text-blue-300 hover:text-white hover:bg-blue-500/20 border border-blue-500/30'
            }`}
          >
            Ambos
          </button>
        </div>
      </div>

      {activeTab === 'veiculos' && (
        <RankingVeiculos />
      )}

      {activeTab === 'motoristas' && (
        <RankingMotoristas />
      )}

      {activeTab === 'ambos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-primary mb-4">Ranking de Veículos</h2>
          </div>
          <div className="lg:col-span-1">
            <div className="space-y-6">
              <RankingVeiculos />
            </div>
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-primary mb-4 mt-6">Ranking de Motoristas</h2>
          </div>
          <div className="lg:col-span-1">
            <div className="space-y-6">
              <RankingMotoristas />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rankings;

