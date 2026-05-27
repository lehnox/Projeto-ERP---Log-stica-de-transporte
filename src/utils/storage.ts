// Utilitário para gerenciar dados no localStorage com tratamento de datas
export const storage = {
  get: <T>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      if (!item) return null;
      
      const parsed = JSON.parse(item);
      
      // Converter strings de data de volta para objetos Date
      if (Array.isArray(parsed)) {
        return parsed.map((item: any) => {
          if (item.data && typeof item.data === 'string') {
            return { ...item, data: new Date(item.data) };
          }
          return item;
        }) as T;
      }
      
      return parsed;
    } catch (error) {
      console.error(`Erro ao ler ${key} do localStorage:`, error);
      return null;
    }
  },
  set: <T>(key: string, value: T): void => {
    try {
      // Converter objetos Date para strings antes de salvar
      const serialized = JSON.stringify(value, (_key, val) => {
        if (val instanceof Date) {
          return val.toISOString();
        }
        return val;
      });
      
      localStorage.setItem(key, serialized);
      
      // Verificar se salvou corretamente
      const saved = localStorage.getItem(key);
      if (!saved) {
        console.warn(`Aviso: Dados de ${key} podem não ter sido salvos corretamente`);
      }
    } catch (error) {
      console.error(`Erro ao salvar ${key} no localStorage:`, error);
      
      // Tentar limpar espaço se estiver cheio
      if (error instanceof DOMException && error.code === 22) {
        console.warn('localStorage cheio. Tentando limpar dados antigos...');
        try {
          // Limpar apenas se for muito antigo (mais de 30 dias)
          const keys = Object.keys(localStorage);
          keys.forEach(k => {
            if (k.startsWith('temp_') || k.startsWith('cache_')) {
              localStorage.removeItem(k);
            }
          });
          // Tentar salvar novamente
          localStorage.setItem(key, JSON.stringify(value));
        } catch (retryError) {
          console.error('Não foi possível salvar mesmo após limpeza:', retryError);
        }
      }
    }
  },
  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Erro ao remover ${key} do localStorage:`, error);
    }
  },
  clear: (): void => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Erro ao limpar localStorage:', error);
    }
  },
  // Backup automático
  backup: (): string => {
    try {
      const backup: Record<string, any> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          backup[key] = localStorage.getItem(key);
        }
      }
      return JSON.stringify(backup);
    } catch (error) {
      console.error('Erro ao criar backup:', error);
      return '{}';
    }
  },
  restore: (backupData: string): boolean => {
    try {
      const backup = JSON.parse(backupData);
      Object.keys(backup).forEach(key => {
        localStorage.setItem(key, backup[key]);
      });
      return true;
    } catch (error) {
      console.error('Erro ao restaurar backup:', error);
      return false;
    }
  },
};

