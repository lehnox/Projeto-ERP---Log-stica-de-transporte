import React, { createContext, useContext, useState, useEffect } from 'react';
import { Veiculo, Motorista, Abastecimento, Manutencao, Rota, Equipe, NomenclaturaRota, RoteirizacaoBase } from '../types';
import { storage } from '../utils/storage';

interface DashboardFilters {
  mes?: number;
  ano?: number;
  dia?: number;
}

interface AppContextType {
  veiculos: Veiculo[];
  motoristas: Motorista[];
  abastecimentos: Abastecimento[];
  manutencoes: Manutencao[];
  rotas: Rota[];
  equipe: Equipe[];
  nomenclaturasRotas: NomenclaturaRota[];
  roteirizacoesBase: RoteirizacaoBase[];
  dashboardFilters: DashboardFilters;
  dashboardShowFilters: boolean;
  setDashboardFilters: (filters: DashboardFilters) => void;
  setDashboardShowFilters: (show: boolean) => void;
  setVeiculos: React.Dispatch<React.SetStateAction<Veiculo[]>>;
  setMotoristas: React.Dispatch<React.SetStateAction<Motorista[]>>;
  setAbastecimentos: React.Dispatch<React.SetStateAction<Abastecimento[]>>;
  setManutencoes: React.Dispatch<React.SetStateAction<Manutencao[]>>;
  addVeiculo: (veiculo: Veiculo) => void;
  updateVeiculo: (id: string, veiculo: Partial<Veiculo>) => void;
  deleteVeiculo: (id: string) => void;
  addMotorista: (motorista: Motorista) => void;
  updateMotorista: (id: string, motorista: Partial<Motorista>) => void;
  addAbastecimento: (abastecimento: Abastecimento) => void;
  updateAbastecimento: (id: string, abastecimento: Partial<Abastecimento>) => void;
  deleteAbastecimento: (id: string) => void;
  addManutencao: (manutencao: Manutencao) => void;
  addRota: (rota: Rota) => void;
  addEquipe: (membro: Equipe) => void;
  updateEquipe: (id: string, membro: Partial<Equipe>) => void;
  deleteEquipe: (id: string) => void;
  addNomenclaturaRota: (nomenclatura: NomenclaturaRota) => void;
  deleteNomenclaturaRota: (id: string) => void;
  addRoteirizacaoBase: (roteirizacao: RoteirizacaoBase) => void;
  updateRoteirizacaoBase: (id: string, roteirizacao: Partial<RoteirizacaoBase>) => void;
  deleteRoteirizacaoBase: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [abastecimentos, setAbastecimentos] = useState<Abastecimento[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [rotas, setRotas] = useState<Rota[]>([]);
  const [equipe, setEquipe] = useState<Equipe[]>([]);
  const [nomenclaturasRotas, setNomenclaturasRotas] = useState<NomenclaturaRota[]>([]);
  const [roteirizacoesBase, setRoteirizacoesBase] = useState<RoteirizacaoBase[]>([]);
  const [dashboardFilters, setDashboardFilters] = useState<DashboardFilters>({});
  const [dashboardShowFilters, setDashboardShowFilters] = useState(false);

  // Carregar dados do localStorage
  useEffect(() => {
    const savedVeiculos = storage.get<Veiculo[]>('veiculos') || [];
    const savedMotoristas = storage.get<Motorista[]>('motoristas') || [];
    const savedAbastecimentos = storage.get<Abastecimento[]>('abastecimentos') || [];
    const savedManutencoes = storage.get<Manutencao[]>('manutencoes') || [];
    const savedRotas = storage.get<Rota[]>('rotas') || [];
    const savedEquipe = storage.get<Equipe[]>('equipe') || [];
    const savedNomenclaturas = storage.get<NomenclaturaRota[]>('nomenclaturasRotas') || [];
    const savedRoteirizacoes = storage.get<RoteirizacaoBase[]>('roteirizacoesBase') || [];

    setVeiculos(savedVeiculos);
    setMotoristas(savedMotoristas);
    setAbastecimentos(savedAbastecimentos);
    setManutencoes(savedManutencoes);
    setRotas(savedRotas);
    setEquipe(savedEquipe);
    setNomenclaturasRotas(savedNomenclaturas);
    setRoteirizacoesBase(savedRoteirizacoes);
  }, []);

  // Salvar dados no localStorage quando mudarem (com debounce para performance)
  useEffect(() => {
    if (veiculos.length > 0 || localStorage.getItem('veiculos')) {
      const timeoutId = setTimeout(() => {
        storage.set('veiculos', veiculos);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [veiculos]);

  useEffect(() => {
    if (motoristas.length > 0 || localStorage.getItem('motoristas')) {
      const timeoutId = setTimeout(() => {
        storage.set('motoristas', motoristas);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [motoristas]);

  useEffect(() => {
    if (abastecimentos.length > 0 || localStorage.getItem('abastecimentos')) {
      const timeoutId = setTimeout(() => {
        storage.set('abastecimentos', abastecimentos);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [abastecimentos]);

  useEffect(() => {
    if (manutencoes.length > 0 || localStorage.getItem('manutencoes')) {
      const timeoutId = setTimeout(() => {
        storage.set('manutencoes', manutencoes);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [manutencoes]);

  useEffect(() => {
    if (rotas.length > 0 || localStorage.getItem('rotas')) {
      const timeoutId = setTimeout(() => {
        storage.set('rotas', rotas);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [rotas]);

  useEffect(() => {
    if (equipe.length > 0 || localStorage.getItem('equipe')) {
      const timeoutId = setTimeout(() => {
        storage.set('equipe', equipe);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [equipe]);

  useEffect(() => {
    if (nomenclaturasRotas.length > 0 || localStorage.getItem('nomenclaturasRotas')) {
      const timeoutId = setTimeout(() => {
        storage.set('nomenclaturasRotas', nomenclaturasRotas);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [nomenclaturasRotas]);

  useEffect(() => {
    if (roteirizacoesBase.length > 0 || localStorage.getItem('roteirizacoesBase')) {
      const timeoutId = setTimeout(() => {
        storage.set('roteirizacoesBase', roteirizacoesBase);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [roteirizacoesBase]);

  const addVeiculo = (veiculo: Veiculo) => {
    setVeiculos([...veiculos, veiculo]);
  };

  const updateVeiculo = (id: string, veiculo: Partial<Veiculo>) => {
    setVeiculos(veiculos.map(v => (v.id === id ? { ...v, ...veiculo } : v)));
  };

  const deleteVeiculo = (id: string) => {
    setVeiculos(veiculos.filter(v => v.id !== id));
  };

  const addMotorista = (motorista: Motorista) => {
    setMotoristas([...motoristas, motorista]);
  };

  const updateMotorista = (id: string, motorista: Partial<Motorista>) => {
    setMotoristas(motoristas.map(m => (m.id === id ? { ...m, ...motorista } : m)));
  };

  const addAbastecimento = (abastecimento: Abastecimento) => {
    setAbastecimentos([...abastecimentos, abastecimento]);
  };

  const updateAbastecimento = (id: string, abastecimento: Partial<Abastecimento>) => {
    setAbastecimentos(abastecimentos.map(a => (a.id === id ? { ...a, ...abastecimento } : a)));
  };

  const deleteAbastecimento = (id: string) => {
    setAbastecimentos(abastecimentos.filter(a => a.id !== id));
  };

  const addManutencao = (manutencao: Manutencao) => {
    setManutencoes([...manutencoes, manutencao]);
  };

  const addRota = (rota: Rota) => {
    setRotas([...rotas, rota]);
  };

  const addEquipe = (membro: Equipe) => {
    setEquipe([...equipe, membro]);
  };

  const updateEquipe = (id: string, membro: Partial<Equipe>) => {
    setEquipe(equipe.map(e => e.id === id ? { ...e, ...membro } : e));
  };

  const deleteEquipe = (id: string) => {
    setEquipe(equipe.filter(e => e.id !== id));
  };

  const addNomenclaturaRota = (nomenclatura: NomenclaturaRota) => {
    setNomenclaturasRotas([...nomenclaturasRotas, nomenclatura]);
  };

  const deleteNomenclaturaRota = (id: string) => {
    setNomenclaturasRotas(nomenclaturasRotas.filter(n => n.id !== id));
  };

  const addRoteirizacaoBase = (roteirizacao: RoteirizacaoBase) => {
    setRoteirizacoesBase([...roteirizacoesBase, roteirizacao]);
  };

  const updateRoteirizacaoBase = (id: string, roteirizacao: Partial<RoteirizacaoBase>) => {
    setRoteirizacoesBase(roteirizacoesBase.map(r => (r.id === id ? { ...r, ...roteirizacao } : r)));
  };

  const deleteRoteirizacaoBase = (id: string) => {
    setRoteirizacoesBase(roteirizacoesBase.filter(r => r.id !== id));
  };

  return (
    <AppContext.Provider
      value={{
        veiculos,
        motoristas,
        abastecimentos,
        manutencoes,
        rotas,
        equipe,
        nomenclaturasRotas,
        roteirizacoesBase,
        dashboardFilters,
        dashboardShowFilters,
        setDashboardFilters,
        setDashboardShowFilters,
        setVeiculos,
        setMotoristas,
        setAbastecimentos,
        setManutencoes,
        addVeiculo,
        updateVeiculo,
        deleteVeiculo,
        addMotorista,
        updateMotorista,
        addAbastecimento,
        updateAbastecimento,
        deleteAbastecimento,
        addManutencao,
        addRota,
        addEquipe,
        updateEquipe,
        deleteEquipe,
        addNomenclaturaRota,
        deleteNomenclaturaRota,
        addRoteirizacaoBase,
        updateRoteirizacaoBase,
        deleteRoteirizacaoBase,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp deve ser usado dentro de AppProvider');
  }
  return context;
};

