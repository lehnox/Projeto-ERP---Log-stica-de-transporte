import React, { createContext, useContext, useState, useEffect } from 'react';
import { storage } from '../utils/storage';
import { db } from '../services/databaseService';

export type UserRole = 'admin' | 'viewer';

export interface User {
  id?: number;
  username: string;
  role: UserRole;
  nome?: string;
  email?: string;
  telefone?: string;
  foto?: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  canEdit: () => boolean;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = storage.get<User>('auth_user');
    return saved;
  });

  useEffect(() => {
    if (user) {
      storage.set('auth_user', user);
    } else {
      storage.remove('auth_user');
    }
  }, [user]);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const lowerUsername = username.toLowerCase();
      const dbUser = await db.users.getByUsername(lowerUsername);
      
      if (dbUser && dbUser.password === password) {
        const newUser: User = {
          id: dbUser.id,
          username: dbUser.username,
          role: dbUser.role,
        };
        setUser(newUser);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      // Fallback para desenvolvimento
      const DEFAULT_USERS = {
        admin: { username: 'admin', password: 'admin123', role: 'admin' as UserRole },
        viewer: { username: 'viewer', password: 'viewer123', role: 'viewer' as UserRole },
      };
      
      const lowerUsername = username.toLowerCase();
      if (lowerUsername === DEFAULT_USERS.admin.username && password === DEFAULT_USERS.admin.password) {
        setUser({ username: DEFAULT_USERS.admin.username, role: DEFAULT_USERS.admin.role });
        return true;
      }
      if (lowerUsername === DEFAULT_USERS.viewer.username && password === DEFAULT_USERS.viewer.password) {
        setUser({ username: DEFAULT_USERS.viewer.username, role: DEFAULT_USERS.viewer.role });
        return true;
      }
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    storage.remove('auth_user');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    storage.set('auth_user', updatedUser);
  };

  const isAuthenticated = user !== null;
  const isAdmin = user?.role === 'admin';
  
  const canEdit = () => {
    return isAdmin;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, isAdmin, canEdit, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};

