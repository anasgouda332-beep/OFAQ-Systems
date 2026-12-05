const { contextBridge, ipcRenderer } = require('electron');

function syncStorage(channel, ...args) {
  const result = ipcRenderer.sendSync(channel, ...args);
  if (result && typeof result === 'object' && result.__ofaqError) {
    throw new Error(result.__ofaqError);
  }
  return result;
}

contextBridge.exposeInMainWorld('ofaqDesktop', Object.freeze({
  getLicenseStatus: () => ipcRenderer.invoke('ofaq:license-status'),
  activate: (key) => ipcRenderer.invoke('ofaq:activate', key)
}));

contextBridge.exposeInMainWorld('ofaqSecureStorage', Object.freeze({
  getItem: (key) => syncStorage('ofaq:storage-get', String(key)),
  setItem: (key, value) => syncStorage('ofaq:storage-set', String(key), String(value))
}));
