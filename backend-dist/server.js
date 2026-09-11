import express from "express";
import cors from "cors";
import { Client } from "ads-client";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = 3001;
const frontendPath = path.join(__dirname, "../dist");
app.use(cors());
app.use(express.json());
app.use(express.static(frontendPath));
/*
|--------------------------------------------------------------------------
| HTTP SERVER
|--------------------------------------------------------------------------
|
| Express and WebSocket use the same server and port.
|
*/
const httpServer = createServer(app);
/*
|--------------------------------------------------------------------------
| WEBSOCKET SERVER
|--------------------------------------------------------------------------
|
| React connects once to this WebSocket.
|
| The backend sends PLC updates to React whenever an ADS
| subscription reports a change.
|
*/
const wss = new WebSocketServer({
    server: httpServer,
    path: "/ws",
});
/*
|--------------------------------------------------------------------------
| PLC CLIENT
|--------------------------------------------------------------------------
|
| The client is initially empty.
| The frontend sends the real PLC configuration later.
|
*/
let client = new Client({
    targetAmsNetId: "",
    targetAdsPort: 0,
    routerAddress: "",
    routerTcpPort: 0,
    localAmsNetId: "",
    localAdsPort: 0,
    rawClient: false,
});
/*
|--------------------------------------------------------------------------
| PLC PATHS
|--------------------------------------------------------------------------
|
| These are the three PLC structures that the frontend needs.
|
*/
const axisPath = "gDevices.gJoints";
const boardsPath = "gHl.AdsStat";
const boardsCtrlPath = "gHl.AdsCtrl";
const infoPath = "gHl.AdsDiagOut";
/*
|--------------------------------------------------------------------------
| CONNECTION STATE
|--------------------------------------------------------------------------
*/
let plcConnected = false;
/*
|--------------------------------------------------------------------------
| SUBSCRIPTIONS
|--------------------------------------------------------------------------
|
| We keep references to the subscriptions so that they can be
| removed when connecting to another PLC.
|
*/
let axisSubscription;
let boardsSubscription;
let boardsCtrlSubscription;
let infoSubscription;
const subCycleTime = 1000;
/*
|--------------------------------------------------------------------------
| SEND DATA TO FRONTEND
|--------------------------------------------------------------------------
|
*/
function sendToFrontend(type, data) {
    const message = JSON.stringify({
        type,
        data,
    });
    wss.clients.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(message);
        }
    });
}
/*
|--------------------------------------------------------------------------
| REMOVE OLD SUBSCRIPTIONS
|--------------------------------------------------------------------------
*/
async function clearSubscriptions() {
    try {
        if (axisSubscription) {
            await client.unsubscribe(axisSubscription);
            axisSubscription = undefined;
        }
    }
    catch (error) {
        console.error("Axis unsubscribe error:", error);
    }
    try {
        if (boardsSubscription) {
            await client.unsubscribe(boardsSubscription);
            boardsSubscription = undefined;
        }
    }
    catch (error) {
        console.error("Boards unsubscribe error:", error);
    }
    try {
        if (boardsCtrlSubscription) {
            await client.unsubscribe(boardsCtrlSubscription);
            boardsCtrlSubscription = undefined;
        }
    }
    catch (error) {
        console.error("Boards control unsubscribe error:", error);
    }
    try {
        if (infoSubscription) {
            await client.unsubscribe(infoSubscription);
            infoSubscription = undefined;
        }
    }
    catch (error) {
        console.error("info unsubscribe error:", error);
    }
}
async function subscribeToPLCData() {
    /*
    |--------------------------------------------------------------------------
    | JOINTS
    |--------------------------------------------------------------------------
    */
    axisSubscription = await client.subscribe({
        target: axisPath,
        callback: (data) => {
            console.log("PLC joints changed");
            sendToFrontend("plc-joints", data.value);
        },
        cycleTime: subCycleTime,
    });
    /*
    |--------------------------------------------------------------------------
    | SENSORS
    |--------------------------------------------------------------------------
    */
    boardsSubscription = await client.subscribe({
        target: boardsPath,
        callback: (data) => {
            console.log("PLC sensors changed");
            sendToFrontend("plc-sensors", data.value);
        },
        cycleTime: subCycleTime,
    });
    /*
    |--------------------------------------------------------------------------
    | CONTROL
    |--------------------------------------------------------------------------
    */
    boardsCtrlSubscription = await client.subscribe({
        target: boardsCtrlPath,
        callback: (data) => {
            sendToFrontend("plc-control", data.value);
        },
        cycleTime: subCycleTime,
    });
    infoSubscription = await client.subscribe({
        target: infoPath,
        callback: (data) => {
            sendToFrontend("plc-info", data.value);
        },
        cycleTime: subCycleTime,
    });
    console.log("PLC subscriptions started");
}
/*
|--------------------------------------------------------------------------
| WEBSOCKET CONNECTION
|--------------------------------------------------------------------------
|
| React opens this connection once.
|
*/
wss.on("connection", (ws) => {
    console.log("Frontend WebSocket connected");
    ws.on("close", () => {
        console.log("Frontend WebSocket disconnected");
    });
    ws.on("error", (error) => {
        console.error("WebSocket error:", error);
    });
});
/*
|--------------------------------------------------------------------------
| START CONNECTING PLC
|--------------------------------------------------------------------------
|
*/
app.post("/api/StartConnectingPLC", async (req, res) => {
    try {
        const { targetAmsNetId, targetAdsPort, routerAddress, routerTcpPort, localAmsNetId, localAdsPort, rawClient, } = req.body;
        /*
        |--------------------------------------------------------------------------
        | VALIDATE CONFIGURATION
        |--------------------------------------------------------------------------
        */
        if (!targetAmsNetId ||
            !targetAdsPort ||
            !routerAddress ||
            !routerTcpPort ||
            !localAmsNetId ||
            !localAdsPort) {
            return res.status(400).json({
                success: false,
                error: "Invalid PLC connection configuration",
            });
        }
        /*
        |--------------------------------------------------------------------------
        | REMOVE OLD SUBSCRIPTIONS
        |--------------------------------------------------------------------------
        */
        await clearSubscriptions();
        /*
        |--------------------------------------------------------------------------
        | DISCONNECT PREVIOUS PLC
        |--------------------------------------------------------------------------
        */
        if (plcConnected) {
            try {
                await client.disconnect();
            }
            catch (error) {
                console.error("Previous PLC disconnect error:", error);
            }
        }
        plcConnected = false;
        /*
        |--------------------------------------------------------------------------
        | CREATE NEW ADS CLIENT
        |--------------------------------------------------------------------------
        */
        client = new Client({
            targetAmsNetId,
            targetAdsPort,
            routerAddress,
            routerTcpPort,
            localAmsNetId,
            localAdsPort,
            rawClient: rawClient ?? false,
        });
        /*
        |--------------------------------------------------------------------------
        | CONNECT TO PLC
        |--------------------------------------------------------------------------
        */
        const connection = await client.connect();
        plcConnected = true;
        console.log("Connected to PLC");
        console.log("Target AMS:", connection.targetAmsNetId);
        console.log("Local AMS:", connection.localAmsNetId);
        console.log("Local ADS Port:", connection.localAdsPort);
        /*
        |--------------------------------------------------------------------------
        | START ADS SUBSCRIPTIONS
        |--------------------------------------------------------------------------
        |
        */
        await subscribeToPLCData();
        return res.json({
            success: true,
            message: "PLC is found and connected",
        });
    }
    catch (error) {
        plcConnected = false;
        await clearSubscriptions();
        console.error("PLC connection error:", error);
        return res.status(503).json({
            success: false,
            error: error instanceof Error ? error.message : "Unknown PLC connection error",
        });
    }
});
/*
|--------------------------------------------------------------------------
| WRITE TO PLC
|--------------------------------------------------------------------------
|
*/
app.post("/api/write-plc", async (req, res) => {
    try {
        if (!plcConnected) {
            return res.status(503).json({
                success: false,
                error: "PLC is not connected",
            });
        }
        const { path, value } = req.body;
        console.log("Write path:", path);
        console.log("Write value:", value);
        if (!path) {
            return res.status(400).json({
                success: false,
                error: "PLC variable path is required",
            });
        }
        const result = await client.writeValue(path, value);
        return res.json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error("PLC write error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "PLC write failed",
        });
    }
});
app.get("/api/read-plc", async (_req, res) => {
    if (!plcConnected) {
        return res.status(503).json({
            success: false,
            error: "PLC not connected",
        });
    }
    try {
        const [axisResult, boardsResult, boardsCtrlResult, infoResult] = await Promise.all([
            client.readValue(axisPath),
            client.readValue(boardsPath),
            client.readValue(boardsCtrlPath),
            client.readValue(infoPath),
        ]);
        return res.json({
            success: true,
            data: {
                joints: axisResult.value,
                sensors: boardsResult.value,
                axisCtrl: boardsCtrlResult.value,
                info: infoResult.value,
            },
        });
    }
    catch (error) {
        console.error("ADS read error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "Unknown ADS error",
        });
    }
});
/*
|--------------------------------------------------------------------------
| START SERVER
|--------------------------------------------------------------------------
*/
app.get("/{*splat}", (_req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});
httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Backend server running on port ${PORT}`);
    console.log(`HMI available at http://localhost:${PORT}`);
    console.log(`LAN HMI available on port ${PORT}`);
    console.log(`WebSocket server running on port ${PORT}/ws`);
});
