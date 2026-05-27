// Serviço para comunicação com o banco de dados via Electron IPC
// Em desenvolvimento, usa localStorage como fallback

interface DatabaseAPI {
  users: {
    getAll: () => Promise<any[]>;
    getByUsername: (username: string) => Promise<any>;
    create: (username: string, password: string, role: 'admin' | 'viewer') => Promise<any>;
    update: (id: number, username: string, password: string | null, role: 'admin' | 'viewer') => Promise<any>;
    delete: (id: number) => Promise<any>;
  };
  settings: {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string) => Promise<any>;
  };
  imported: {
    save: (tableName: string, data: any) => Promise<any>;
    get: (tableName: string) => Promise<any>;
    getAll: () => Promise<any[]>;
  };
}

declare global {
  interface Window {
    electronAPI?: {
      db: DatabaseAPI;
    };
  }
}

// Fallback para desenvolvimento (usando localStorage)
const initDefaultUsers = () => {
  const users = JSON.parse(localStorage.getItem('db_users') || '[]');
  const hasAdmin = users.some((u: any) => u.username === 'admin');
  const hasViewer = users.some((u: any) => u.username === 'viewer');
  
  if (!hasAdmin) {
    users.push({
      id: 1,
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }
  
  if (!hasViewer) {
    users.push({
      id: 2,
      username: 'viewer',
      password: 'viewer123',
      role: 'viewer',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }
  
  if (!hasAdmin || !hasViewer) {
    localStorage.setItem('db_users', JSON.stringify(users));
  }
  
  return users;
};

const localStorageFallback = {
  users: {
    getAll: async () => {
      return initDefaultUsers();
    },
    getByUsername: async (username: string) => {
      const users = initDefaultUsers();
      return users.find((u: any) => u.username === username) || null;
    },
    create: async (username: string, password: string, role: 'admin' | 'viewer') => {
      const users = JSON.parse(localStorage.getItem('db_users') || '[]');
      const newUser = {
        id: Date.now(),
        username,
        password,
        role,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      users.push(newUser);
      localStorage.setItem('db_users', JSON.stringify(users));
      return { lastInsertRowid: newUser.id };
    },
    update: async (id: number, username: string, password: string | null, role: 'admin' | 'viewer') => {
      const users = JSON.parse(localStorage.getItem('db_users') || '[]');
      const index = users.findIndex((u: any) => u.id === id);
      if (index >= 0) {
        users[index] = {
          ...users[index],
          username,
          role,
          updated_at: new Date().toISOString(),
          ...(password && { password }),
        };
        localStorage.setItem('db_users', JSON.stringify(users));
      }
      return { changes: index >= 0 ? 1 : 0 };
    },
    delete: async (id: number) => {
      const users = JSON.parse(localStorage.getItem('db_users') || '[]');
      const filtered = users.filter((u: any) => u.id !== id && u.role !== 'admin');
      localStorage.setItem('db_users', JSON.stringify(filtered));
      return { changes: users.length - filtered.length };
    },
  },
  settings: {
    get: async (key: string) => {
      return localStorage.getItem(`db_setting_${key}`);
    },
    set: async (key: string, value: string) => {
      localStorage.setItem(`db_setting_${key}`, value);
      return { changes: 1 };
    },
  },
  imported: {
    save: async (tableName: string, data: any) => {
      const imported = JSON.parse(localStorage.getItem('db_imported') || '[]');
      imported.push({
        id: Date.now(),
        table_name: tableName,
        data: JSON.stringify(data),
        imported_at: new Date().toISOString(),
      });
      localStorage.setItem('db_imported', JSON.stringify(imported));
      return { lastInsertRowid: Date.now() };
    },
    get: async (tableName: string) => {
      const imported = JSON.parse(localStorage.getItem('db_imported') || '[]');
      const item = imported
        .filter((i: any) => i.table_name === tableName)
        .sort((a: any, b: any) => new Date(b.imported_at).getTime() - new Date(a.imported_at).getTime())[0];
      return item ? JSON.parse(item.data) : null;
    },
    getAll: async () => {
      return JSON.parse(localStorage.getItem('db_imported') || '[]');
    },
  },
};

export const db = window.electronAPI?.db || localStorageFallback;

