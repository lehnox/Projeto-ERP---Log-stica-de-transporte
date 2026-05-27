import { Abastecimento, Veiculo, Manutencao } from '../types';
import { isSameDay, isSameMonth, getDateOnly } from './dateUtils';

export const calcularKML = (
  abastecimentos: Abastecimento[],
  veiculoId: string,
  dataFiltro?: { mes?: number; ano?: number; dia?: number }
): { diario: number; semanal: number; mensal: number } => {
  const hoje = new Date();
  hoje.setHours(12, 0, 0, 0); // Meio-dia para evitar problemas de timezone
  
  const umaSemanaAtras = new Date(hoje);
  umaSemanaAtras.setDate(umaSemanaAtras.getDate() - 7);
  umaSemanaAtras.setHours(0, 0, 0, 0);
  
  const umMesAtras = new Date(hoje);
  umMesAtras.setMonth(umMesAtras.getMonth() - 1);
  umMesAtras.setHours(0, 0, 0, 0);

  // Filtrar por veículo e ordenar por data
  let filtrados = abastecimentos
    .filter(a => a.veiculoId === veiculoId)
    .map(a => ({
      ...a,
      data: new Date(a.data),
    }))
    .sort((a, b) => a.data.getTime() - b.data.getTime());

  // Aplicar filtro de data se fornecido
  if (dataFiltro) {
    filtrados = filtrados.filter(a => {
      const dataAbast = new Date(a.data);
      if (dataFiltro.ano !== undefined && dataAbast.getFullYear() !== dataFiltro.ano) return false;
      if (dataFiltro.mes !== undefined && dataAbast.getMonth() !== dataFiltro.mes) return false;
      if (dataFiltro.dia !== undefined && dataAbast.getDate() !== dataFiltro.dia) return false;
      return true;
    });
  }

  const hojeDate = getDateOnly(hoje);
  const diarios = filtrados.filter(a => isSameDay(new Date(a.data), hojeDate));
  
  const semanais = filtrados.filter(a => {
    const dataAbast = new Date(a.data);
    return dataAbast >= umaSemanaAtras && dataAbast <= hoje;
  });
  
  const mensais = filtrados.filter(a => {
    const dataAbast = new Date(a.data);
    return dataAbast >= umMesAtras && dataAbast <= hoje;
  });

  const calcularMedia = (abs: Abastecimento[]) => {
    if (abs.length < 2) return 0;
    let totalKm = 0;
    let totalLitros = 0;

    // Ordenar por data e KM
    const ordenados = [...abs].sort((a, b) => {
      const dataDiff = new Date(a.data).getTime() - new Date(b.data).getTime();
      if (dataDiff !== 0) return dataDiff;
      return a.kmAtual - b.kmAtual;
    });

    for (let i = 1; i < ordenados.length; i++) {
      const kmRodado = ordenados[i].kmAtual - ordenados[i - 1].kmAtual;
      const litros = ordenados[i].litros;
      
      // Validar: KM deve ser positivo e litros também
      if (kmRodado > 0 && litros > 0) {
        totalKm += kmRodado;
        totalLitros += litros;
      }
    }

    return totalLitros > 0 ? totalKm / totalLitros : 0;
  };

  return {
    diario: calcularMedia(diarios),
    semanal: calcularMedia(semanais),
    mensal: calcularMedia(mensais),
  };
};

export const calcularGastoCombustivel = (
  abastecimentos: Abastecimento[],
  veiculoId: string,
  dataFiltro?: { mes?: number; ano?: number; dia?: number }
): { diario: number; semanal: number; mensal: number } => {
  const hoje = new Date();
  hoje.setHours(12, 0, 0, 0);
  
  const umaSemanaAtras = new Date(hoje);
  umaSemanaAtras.setDate(umaSemanaAtras.getDate() - 7);
  umaSemanaAtras.setHours(0, 0, 0, 0);
  
  const umMesAtras = new Date(hoje);
  umMesAtras.setMonth(umMesAtras.getMonth() - 1);
  umMesAtras.setHours(0, 0, 0, 0);

  let filtrados = abastecimentos
    .filter(a => a.veiculoId === veiculoId)
    .map(a => ({
      ...a,
      data: new Date(a.data),
    }));

  // Aplicar filtro de data se fornecido
  if (dataFiltro) {
    filtrados = filtrados.filter(a => {
      const dataAbast = new Date(a.data);
      if (dataFiltro.ano !== undefined && dataAbast.getFullYear() !== dataFiltro.ano) return false;
      if (dataFiltro.mes !== undefined && dataAbast.getMonth() !== dataFiltro.mes) return false;
      if (dataFiltro.dia !== undefined && dataAbast.getDate() !== dataFiltro.dia) return false;
      return true;
    });
  }

  const hojeDate = getDateOnly(hoje);
  const diario = filtrados
    .filter(a => isSameDay(new Date(a.data), hojeDate))
    .reduce((acc, a) => acc + a.valor, 0);

  const semanal = filtrados
    .filter(a => {
      const dataAbast = new Date(a.data);
      return dataAbast >= umaSemanaAtras && dataAbast <= hoje;
    })
    .reduce((acc, a) => acc + a.valor, 0);

  const mensal = filtrados
    .filter(a => {
      const dataAbast = new Date(a.data);
      return dataAbast >= umMesAtras && dataAbast <= hoje;
    })
    .reduce((acc, a) => acc + a.valor, 0);

  return { diario, semanal, mensal };
};

export const calcularGastoManutencao = (
  manutencoes: Manutencao[],
  veiculoId?: string
): number => {
  const filtrados = veiculoId
    ? manutencoes.filter(m => m.veiculoId === veiculoId)
    : manutencoes;

  return filtrados.reduce((acc, m) => acc + m.valor, 0);
};

export const calcularGastoMotorista = (
  abastecimentos: Abastecimento[],
  manutencoes: Manutencao[],
  motoristaId: string
): { combustivel: number; manutencao: number; total: number } => {
  const gastoCombustivel = abastecimentos
    .filter(a => a.motoristaId === motoristaId)
    .reduce((acc, a) => acc + a.valor, 0);

  const gastoManutencao = manutencoes
    .filter(m => m.motoristaId === motoristaId)
    .reduce((acc, m) => acc + m.valor, 0);

  return {
    combustivel: gastoCombustivel,
    manutencao: gastoManutencao,
    total: gastoCombustivel + gastoManutencao,
  };
};

export const calcularCustoKML = (
  abastecimentos: Abastecimento[],
  veiculoId: string
): number => {
  // Custo por KM rodado em R$
  const filtrados = abastecimentos.filter(a => a.veiculoId === veiculoId);
  if (filtrados.length < 2) return 0;

  const ordenados = [...filtrados].sort((a, b) => 
    new Date(a.data).getTime() - new Date(b.data).getTime()
  );

  let totalKm = 0;
  let totalGasto = 0;

  for (let i = 1; i < ordenados.length; i++) {
    const kmRodado = ordenados[i].kmAtual - ordenados[i - 1].kmAtual;
    if (kmRodado > 0) {
      totalKm += kmRodado;
      totalGasto += ordenados[i].valor;
    }
  }

  return totalKm > 0 ? totalGasto / totalKm : 0;
};

export const calcularRankingVeiculo = (
  veiculo: Veiculo,
  abastecimentos: Abastecimento[],
  manutencoes: Manutencao[]
): number => {
  const kml = calcularKML(abastecimentos, veiculo.id);
  const gastoCombustivel = calcularGastoCombustivel(abastecimentos, veiculo.id);

  // Filtrar manutenções do último mês
  const umMesAtras = new Date();
  umMesAtras.setMonth(umMesAtras.getMonth() - 1);
  const manutencoesMes = manutencoes.filter(
    m => m.veiculoId === veiculo.id && new Date(m.data) >= umMesAtras
  );
  const gastoManutencaoMes = manutencoesMes.reduce((acc, m) => acc + m.valor, 0);

  // Score: maior KM/L = melhor, menor gasto = melhor
  const scoreKML = kml.mensal * 10; // peso 10
  const scoreGasto = 1000 - (gastoManutencaoMes + gastoCombustivel.mensal) / 10; // peso inverso

  return scoreKML + scoreGasto;
};

