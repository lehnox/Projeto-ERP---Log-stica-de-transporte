// Dados de exemplo para desenvolvimento e testes
import { Veiculo, Motorista, Equipe } from '../types';

export const veiculosExemplo: Veiculo[] = [
  {
    id: '1',
    modelo: 'Mercedes-Benz Sprinter',
    placa: 'ABC-1234',
    ano: 2020,
    tipo: 'Van',
    kmAtual: 45000,
    status: 'ativo',
  },
  {
    id: '2',
    modelo: 'Volkswagen Delivery',
    placa: 'DEF-5678',
    ano: 2021,
    tipo: 'Caminhão',
    kmAtual: 32000,
    status: 'ativo',
  },
  {
    id: '3',
    modelo: 'Fiat Ducato',
    placa: 'GHI-9012',
    ano: 2019,
    tipo: 'Van',
    kmAtual: 68000,
    status: 'manutencao',
  },
];

export const motoristasExemplo: Motorista[] = [
  {
    id: '1',
    nome: 'João Silva',
    cnh: '12345678901',
    categoriaCNH: 'B',
    selo: 'ouro',
    melhorFuncionario: true,
    escala: '12x36',
    multas: 0,
    rotas: ['Centro', 'Zona Norte', 'Zona Sul'],
    horarioTrabalho: '06:00 - 18:00',
    veiculoAtual: '1',
    telefone: '5581999999999',
  },
  {
    id: '2',
    nome: 'Maria Santos',
    cnh: '98765432109',
    categoriaCNH: 'C',
    selo: 'prata',
    melhorFuncionario: false,
    escala: '6x1',
    multas: 1,
    rotas: ['Centro', 'Zona Oeste'],
    horarioTrabalho: '08:00 - 17:00',
    veiculoAtual: '2',
    telefone: '5581888888888',
  },
  {
    id: '3',
    nome: 'Pedro Oliveira',
    cnh: '11223344556',
    categoriaCNH: 'B',
    selo: 'bronze',
    melhorFuncionario: false,
    escala: '5x2',
    multas: 2,
    rotas: ['Zona Norte'],
    horarioTrabalho: '07:00 - 16:00',
    veiculoAtual: '3',
    telefone: '5581777777777',
  },
];

export const equipeExemplo: Equipe[] = [
  {
    id: '1',
    nome: 'Carlos Mendes',
    cargo: 'gestor',
    telefone: '5581999999999',
    email: 'carlos.mendes@empresa.com',
  },
  {
    id: '2',
    nome: 'Ana Costa',
    cargo: 'assistente',
    telefone: '5581888888888',
    email: 'ana.costa@empresa.com',
    supervisorId: '1',
  },
];


