const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("charafi", {
  getSystemInfo: () =>
    ipcRenderer.invoke("system:info"),

  openApp: (name) =>
    ipcRenderer.invoke("system:open", name),

  cleanTemp: () =>
    ipcRenderer.invoke("system:clean"),

  getCPU: () =>
    ipcRenderer.invoke("system:cpu")
});
