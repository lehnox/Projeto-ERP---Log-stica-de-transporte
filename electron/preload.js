import { contextBridge, ipcRenderer } from 'electron';

// Expor APIs seguras para o renderer
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  versions: process.versions,
  
  // Database API
  db: {
    users: {
      getAll: () => ipcRenderer.invoke('db:users:getAll'),
      getByUsername: (username) => ipcRenderer.invoke('db:users:getByUsername', username),
      create: (username, password, role) => 
        ipcRenderer.invoke('db:users:create', username, password, role),
      update: (id, username, password, role) => 
        ipcRenderer.invoke('db:users:update', id, username, password, role),
      delete: (id) => ipcRenderer.invoke('db:users:delete', id),
    },
    settings: {
      get: (key) => ipcRenderer.invoke('db:settings:get', key),
      set: (key, value) => ipcRenderer.invoke('db:settings:set', key, value),
    },
    imported: {
      save: (tableName, data) => ipcRenderer.invoke('db:imported:save', tableName, data),
      get: (tableName) => ipcRenderer.invoke('db:imported:get', tableName),
      getAll: () => ipcRenderer.invoke('db:imported:getAll'),
    },
  },
});

