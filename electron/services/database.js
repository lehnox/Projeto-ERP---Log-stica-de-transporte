import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Caminho do banco de dados
const getDbPath = () => {
  if (process.env.NODE_ENV === 'development') {
    return path.join(process.cwd(), 'dashboard.db');
  }
  // Em produção, usar AppData do usuário
  const userDataPath = app.getPath('userData');
  const dbDir = path.join(userDataPath, 'DashboardLogistica');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  return path.join(dbDir, 'dashboard.db');
};

let db = null;

export const initDatabase = () => {
  if (db) return db;
  
  const dbPath = getDbPath();
  db = new Database(dbPath);
  
  // Habilitar foreign keys
  db.pragma('foreign_keys = ON');
  
  // Criar tabelas
  createTables();
  
  return db;
};

const createTables = () => {
  if (!db) return;
  
  // Tabela de usuários
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'viewer')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Tabela de configurações
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Tabela de dados importados
  db.exec(`
    CREATE TABLE IF NOT EXISTS imported_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_name TEXT NOT NULL,
      data TEXT NOT NULL,
      imported_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Criar usuário admin padrão se não existir
  const adminExists = db.prepare('SELECT COUNT(*) as count FROM users WHERE username = ?').get('admin');
  if (!adminExists || adminExists.count === 0) {
    // Senha: admin123 (hash simples - em produção usar bcrypt)
    db.prepare(`
      INSERT INTO users (username, password, role) 
      VALUES (?, ?, ?)
    `).run('admin', 'admin123', 'admin');
  }
  
  // Criar usuário viewer padrão se não existir
  const viewerExists = db.prepare('SELECT COUNT(*) as count FROM users WHERE username = ?').get('viewer');
  if (!viewerExists || viewerExists.count === 0) {
    db.prepare(`
      INSERT INTO users (username, password, role) 
      VALUES (?, ?, ?)
    `).run('viewer', 'viewer123', 'viewer');
  }
};

export const getDatabase = () => {
  if (!db) {
    initDatabase();
  }
  return db;
};

export const closeDatabase = () => {
  if (db) {
    db.close();
    db = null;
  }
};

// Funções para usuários
export const userQueries = {
  getAll: () => {
    const stmt = db.prepare('SELECT id, username, role, created_at, updated_at FROM users ORDER BY created_at DESC');
    return stmt.all();
  },
  
  getByUsername: (username) => {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    return stmt.get(username);
  },
  
  create: (username, password, role) => {
    const stmt = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
    return stmt.run(username, password, role);
  },
  
  update: (id, username, password, role) => {
    if (password) {
      const stmt = db.prepare('UPDATE users SET username = ?, password = ?, role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
      return stmt.run(username, password, role, id);
    } else {
      const stmt = db.prepare('UPDATE users SET username = ?, role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
      return stmt.run(username, role, id);
    }
  },
  
  delete: (id) => {
    const stmt = db.prepare('DELETE FROM users WHERE id = ? AND role != "admin"');
    return stmt.run(id);
  },
};

// Funções para configurações
export const settingsQueries = {
  get: (key) => {
    const stmt = db.prepare('SELECT value FROM settings WHERE key = ?');
    const result = stmt.get(key);
    return result ? result.value : null;
  },
  
  set: (key, value) => {
    const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)');
    return stmt.run(key, value);
  },
};

// Funções para dados importados
export const importedDataQueries = {
  save: (tableName, data) => {
    const stmt = db.prepare('INSERT INTO imported_data (table_name, data) VALUES (?, ?)');
    return stmt.run(tableName, JSON.stringify(data));
  },
  
  get: (tableName) => {
    const stmt = db.prepare('SELECT data FROM imported_data WHERE table_name = ? ORDER BY imported_at DESC LIMIT 1');
    const result = stmt.get(tableName);
    return result ? JSON.parse(result.data) : null;
  },
  
  getAll: () => {
    const stmt = db.prepare('SELECT * FROM imported_data ORDER BY imported_at DESC');
    return stmt.all();
  },
};

