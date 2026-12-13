const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("dailo", {
  cmd: (type, payload) => ipcRenderer.send("cmd", { type, payload }),
  ui: (type, payload) => ipcRenderer.send("ui", { type, payload }),
  onState: (fn) => ipcRenderer.on("state", (_e, s) => fn(s)),
  onEvt: (fn) => ipcRenderer.on("evt", (_e, v) => fn(v)),
  onView: (fn) => ipcRenderer.on("view", (_e, v) => fn(v)),
  getState: () => ipcRenderer.invoke("getState")
});
