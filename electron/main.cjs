const { app, BrowserWindow } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const net = require("net");

let backendProcess = null;
let mainWindow = null;

const PORT = 3001;

function startBackend() {
  const backendPath = path.join(
    process.resourcesPath,
    "backend-dist",
    "server.js",
  );

  console.log("Starting backend:");
  console.log("Backend path:", backendPath);
  console.log("Resources path:", process.resourcesPath);

  backendProcess = spawn(process.execPath, [backendPath], {
    cwd: process.resourcesPath,
    windowsHide: true,

    // Run Electron executable as Node.js
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
    },
  });

  backendProcess.stdout.on("data", (data) => {
    console.log(`[Backend] ${data}`);
  });

  backendProcess.stderr.on("data", (data) => {
    console.error(`[Backend ERROR] ${data}`);
  });

  backendProcess.on("error", (error) => {
    console.error("Failed to start backend:", error);
  });

  backendProcess.on("close", (code) => {
    console.log(`Backend exited with code ${code}`);
  });
}

function waitForBackend() {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Backend did not start within 30 seconds"));
    }, 30000);

    const check = () => {
      const socket = net.createConnection(
        {
          host: "127.0.0.1",
          port: PORT,
        },
        () => {
          clearTimeout(timeout);
          socket.destroy();

          console.log("Backend connection confirmed.");
          resolve();
        },
      );

      socket.on("error", () => {
        socket.destroy();

        if (!backendProcess) {
          clearTimeout(timeout);
          reject(new Error("Backend process is not running."));
          return;
        }

        setTimeout(check, 250);
      });
    };

    check();
  });
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 900,
    minWidth: 1200,
    minHeight: 700,

    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  try {
    await waitForBackend();

    console.log("Backend is ready.");

    const hmiURL = "http://127.0.0.1:3001";

    console.log("Loading HMI:", hmiURL);

    await mainWindow.loadURL(hmiURL);

    console.log("HMI loaded successfully.");
  } catch (error) {
    console.error("Failed to start HMI:", error);

    if (mainWindow) {
      mainWindow.loadURL(
        `data:text/html,
        <html>
          <body style="font-family:Arial;padding:40px">
            <h1>HYRMAN CMM HMI</h1>
            <h2>Failed to start</h2>
            <p>Backend could not be started.</p>
            <pre>${String(error)}</pre>
          </body>
        </html>`,
      );
    }
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  console.log("Electron application starting...");

  startBackend();

  await createWindow();
});

app.on("before-quit", () => {
  console.log("Closing application...");

  if (backendProcess) {
    backendProcess.kill();
    backendProcess = null;
  }
});

app.on("window-all-closed", () => {
  if (backendProcess) {
    backendProcess.kill();
    backendProcess = null;
  }

  if (process.platform !== "darwin") {
    app.quit();
  }
});
