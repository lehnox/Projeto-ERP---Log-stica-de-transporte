import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { initDatabase, closeDatabase, userQueries, settingsQueries, importedDataQueries } from './services/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../build/icon-256.png'),
    titleBarStyle: 'default',
    backgroundColor: '#0f172a',
    show: false, // Não mostrar até carregar
  });

  // Carregar a aplicação
  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
    win.show();
  } else {
    // Em produção, o arquivo está dentro do app.asar ou em resources/app
    const appPath = app.getAppPath();
    const htmlPath = path.join(appPath, 'dist', 'index.html');
    
    console.log('=== DEBUG ELECTION ===');
    console.log('App Path:', appPath);
    console.log('__dirname:', __dirname);
    console.log('HTML Path:', htmlPath);
    console.log('HTML existe?', existsSync(htmlPath));
    
    // Carregar o arquivo HTML
    win.loadFile(htmlPath).then(() => {
      console.log('✓ HTML carregado com sucesso');
      win.show();
    }).catch((err) => {
      console.error('✗ Erro ao carregar HTML:', err);
      // Tentar caminho alternativo
      const altPath = path.join(__dirname, '..', 'dist', 'index.html');
      console.log('Tentando caminho alternativo:', altPath);
      win.loadFile(altPath).then(() => {
        console.log('✓ HTML carregado do caminho alternativo');
        win.show();
      }).catch((err2) => {
        console.error('✗ Erro no caminho alternativo:', err2);
        win.show();
      });
    });
  }

  // Tratamento de erros
  win.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Erro ao carregar:', errorCode, errorDescription);
    win.loadURL('data:text/html,<h1>Erro ao carregar aplicação</h1><p>' + errorDescription + '</p>');
  });

  // Remover menu em produção
  if (process.env.NODE_ENV !== 'development') {
    win.setMenuBarVisibility(false);
  }
}

app.whenReady().then(() => {
  // Inicializar banco de dados
  initDatabase();
  
  // Configurar IPC handlers
  setupIpcHandlers();
  
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

function setupIpcHandlers() {
  // Handlers de usuários
  ipcMain.handle('db:users:getAll', () => {
    return userQueries.getAll();
  });
  
  ipcMain.handle('db:users:getByUsername', (_, username) => {
    return userQueries.getByUsername(username);
  });
  
  ipcMain.handle('db:users:create', (_, username, password, role) => {
    return userQueries.create(username, password, role);
  });
  
  ipcMain.handle('db:users:update', (_, id, username, password, role) => {
    return userQueries.update(id, username, password, role);
  });
  
  ipcMain.handle('db:users:delete', (_, id) => {
    return userQueries.delete(id);
  });
  
  // Handlers de configurações
  ipcMain.handle('db:settings:get', (_, key) => {
    return settingsQueries.get(key);
  });
  
  ipcMain.handle('db:settings:set', (_, key, value) => {
    return settingsQueries.set(key, value);
  });
  
  // Handlers de dados importados
  ipcMain.handle('db:imported:save', (_, tableName, data) => {
    return importedDataQueries.save(tableName, data);
  });
  
  ipcMain.handle('db:imported:get', (_, tableName) => {
    return importedDataQueries.get(tableName);
  });
  
  ipcMain.handle('db:imported:getAll', () => {
    return importedDataQueries.getAll();
  });
}

app.on('before-quit', () => {
  closeDatabase();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

