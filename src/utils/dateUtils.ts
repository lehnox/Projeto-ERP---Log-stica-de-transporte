// Utilitários para manipulação de datas sem problemas de timezone

export const createDateFromString = (dateString: string): Date => {
  // Formato esperado: YYYY-MM-DD
  const [year, month, day] = dateString.split('-').map(Number);
  // Criar data no horário local (sem timezone)
  return new Date(year, month - 1, day, 12, 0, 0); // Meio-dia para evitar problemas de timezone
};

export const getDateOnly = (date: Date): Date => {
  // Retorna apenas a parte de data, sem horas
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

export const isSameDay = (date1: Date, date2: Date): boolean => {
  const d1 = getDateOnly(date1);
  const d2 = getDateOnly(date2);
  return d1.getTime() === d2.getTime();
};

export const isSameMonth = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear() && 
         date1.getMonth() === date2.getMonth();
};

export const isSameYear = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear();
};

export const getMonthYear = (date: Date): { month: number; year: number } => {
  return {
    month: date.getMonth(),
    year: date.getFullYear(),
  };
};

export const formatDateForInput = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};


