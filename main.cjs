const { app, BrowserWindow, ipcMain, shell } = require("electron");
const os = require("os");
const { execFile } = require("child_process");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1250,
    height: 800,
    minWidth: 950,
    minHeight: 650,
    backgroundColor: "#f4f7ff",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile("index.html");
}

app.whenReady().then(createWindow);

ipcMain.handle("system:info", () => ({
  platform: os.platform(),
  release: os.release(),
  arch: os.arch(),
  totalMemory: os.totalmem(),
  freeMemory: os.freemem(),
  cpus: os.cpus().length,
  hostname: os.hostname()
}));

ipcMain.handle("system:open", async (_, target) => {
  const allowed = {
    calculator: "calc.exe",
    notepad: "notepad.exe",
    explorer: "explorer.exe",
    settings: "ms-settings:"
  };

  if (!allowed[target]) throw new Error("Acción no permitida");

  if (target === "settings") {
    await shell.openExternal("ms-settings:");
    return true;
  }

  return new Promise((resolve, reject) => {
    execFile(allowed[target], (error) => {
      if (error) reject(error);
      else resolve(true);
    });
  });
});

ipcMain.handle("system:clean", async () => {
  const { tmpdir } = os;
  const temp = tmpdir();

  return new Promise(resolve => {
    execFile(
      "cmd.exe",
      ["/d", "/s", "/c", "del /f /q /s \"%TEMP%\\*\""],
      { windowsHide: true },
      error => resolve({
        success: !error,
        message: error
          ? "Algunos archivos están en uso."
          : "Limpieza temporal completada."
      })
    );
  });
});

ipcMain.handle("system:cpu", () => {
  return os.cpus().map(cpu => ({
    model: cpu.model,
    speed: cpu.speed
  }));
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
