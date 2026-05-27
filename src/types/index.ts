export interface Veiculo {
  id: string;
  modelo: string;
  placa: string;
  ano: number;
  tipo: string;
  kmAtual: number;
  status: 'ativo' | 'manutencao' | 'inativo';
  foto?: string; // URL da imagem ou base64
  rotaAtual?: string; // Nome da rota atual
  custoRota?: number; // Custo da rota em R$
  faturamentoRota?: number; // Faturamento da rota em R$
  custoMotorista?: number; // Custo do motorista em R$
}

export interface Motorista {
  id: string;
  nome: string;
  foto?: string;
  cnh: string;
  categoriaCNH: string;
  selo?: 'ouro' | 'prata' | 'bronze' | null;
  melhorFuncionario?: boolean;
  escala: string; // '12x36' | '6x1' | '5x2'
  multas: number;
  rotas: string[];
  horarioTrabalho: string;
  veiculoAtual?: string;
  telefone?: string;
}

export interface Abastecimento {
  id: string;
  veiculoId: string;
  data: Date;
  litros: number;
  valor: number;
  kmAtual: number;
  posto: string;
}

export interface Manutencao {
  id: string;
  veiculoId: string;
  motoristaId: string;
  data: Date;
  tipo: 'motor-performance' | 'eletrico-injecao' | 'transmissao-carga' | 'freios' | 'suspensao-direcao' | 'arrefecimento-climatizacao' | 'pneus-exterior' | 'outros';
  servico?: 'servico-mecanico' | 'servico-estetica' | 'lava-jato' | 'revisao-preventiva' | 'revisao-preditiva' | 'revisao-corretiva' | 'sinistro' | 'roubo' | 'guincho' | 'apreensao' | 'servico-eletrica' | 'servico-motor';
  descricao: string;
  peca?: string; // Peça específica selecionada
  pecaOutros?: string; // Peça customizada quando tipo é "outros"
  valor: number;
  kmVeiculo: number;
}

export interface Rota {
  id: string;
  nome: string;
  pontos: string[];
  veiculoId: string;
  motoristaId: string;
  data: Date;
  ordemOtimizada?: string[];
  distanciaTotal?: number;
  tempoEstimado?: number;
}

export interface NomenclaturaRota {
  id: string;
  nome: string; // Ex: MCZ, Recife, Maceió
  descricao?: string;
  pontosPadrao?: string[]; // Pontos padrão para essa rota
  criadoEm: Date;
}

export interface RotaDiaria {
  diaSemana: 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta' | 'sabado' | 'domingo';
  pontos: string[];
  observacao?: string;
}

export interface RoteirizacaoBase {
  id: string;
  nome: string; // Ex: "ROTA CARUARU 1", "RMR1"
  codigo: string; // Ex: "CA1", "JPA1", "RMR1"
  turno: 'manha' | 'tarde' | 'noite';
  horarioSaida: string; // Ex: "5H", "14H"
  rotasDiarias: RotaDiaria[];
  clientesDemanda?: string[];
  insumos?: string[];
  observacaoGeral?: string;
}

export interface KPICombustivel {
  veiculoId: string;
  veiculo: string;
  kmLDiario: number;
  kmLSemanal: number;
  kmLMensal: number;
  gastoDiario: number;
  gastoSemanal: number;
  gastoMensal: number;
}

export interface Equipe {
  id: string;
  nome: string;
  cargo: 'gestor' | 'assistente' | 'motorista';
  foto?: string;
  telefone?: string;
  email?: string;
  supervisorId?: string;
  // Campos adicionais para rankings
  cnh?: string;
  categoriaCNH?: string;
  tempoEmpresa?: number; // em meses
  numeroCadastro?: string;
  quantidadeMultas?: number;
  funcao?: string;
  dataAdmissao?: Date;
  selo?: 'ouro' | 'prata' | 'bronze' | null;
  melhorFuncionario?: boolean;
  escala?: string;
  horarioTrabalho?: string;
  veiculoAtual?: string;
  rotas?: string[];
}

