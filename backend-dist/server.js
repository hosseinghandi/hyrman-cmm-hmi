import express from "express";
import cors from "cors";
import { Client } from "ads-client";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { getConfig } from "./dataLogger/config.js";
import { startTracking, removeTracking, getTrackingStatus, getHistory, createGroup, updateGroup, deleteGroup, updateAddressGroups, } from "./dataLogger/dataLoggerService.js";
import { initializeDataLogger, addDataLoggerAddress, removeDataLoggerAddress, startDataLogger, validateDataLoggerAddress, } from "./dataLogger/dataLoggerPolling.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = 3001;
const frontendPath = path.join(__dirname, "../dist");
app.use(cors());
app.use(express.json());
app.use(express.static(frontendPath));
const httpServer = createServer(app);
const wss = new WebSocketServer({
    server: httpServer,
    path: "/ws",
});
// Uninitialized client reference
let client = null;
export const plcSubscriptions = {
    axisSubscription: undefined,
    boardsSubscription: undefined,
    boardsCtrlSubscription: undefined,
    infoSubscription: undefined,
    ethercatSubscription: undefined,
};
export const plcPath = {
    axisSubscription: {
        path: "gDevices.gJoints",
        event: "plc-joints",
        dataKey: "joints",
    },
    boardsSubscription: {
        path: "gHl.AdsStat",
        event: "plc-sensors",
        dataKey: "sensors",
    },
    boardsCtrlSubscription: {
        path: "gHl.AdsCtrl",
        event: "plc-control",
        dataKey: "axisControl",
    },
    infoSubscription: {
        path: "gHl.AdsDiagOut",
        event: "plc-info",
        dataKey: "info",
    },
    ethercatSubscription: {
        path: "gHl.EthercatCtrl",
        event: "plc-vir-setPoint",
        dataKey: "ethercat",
    },
};
let plcConnected = false;
let currentClientId = "";
const subCycleTime = 1000;
// data base
app.post("/api/data-logger/start-tracking", async (req, res) => {
    try {
        const { address, displayName } = req.body;
        if (!address) {
            return res.status(400).json({
                success: false,
                error: "ADS address is required",
            });
        }
        await validateDataLoggerAddress(address);
        const trackedAddress = startTracking(address, displayName);
        addDataLoggerAddress(address);
        return res.json({
            success: true,
            data: trackedAddress,
        });
    }
    catch (error) {
        console.error("Start tracking error:", error);
        return res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : "Failed to start tracking",
        });
    }
});
// Group Endpoints
app.get("/api/data-logger/groups", (_req, res) => {
    try {
        const config = getConfig();
        return res.json({ success: true, data: config.groups || [] });
    }
    catch (error) {
        console.error("Get groups error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "Failed to read groups",
        });
    }
});
app.get("/api/data-logger/groups/:id", (req, res) => {
    try {
        const { id } = req.params;
        const config = getConfig();
        const group = (config.groups || []).find((g) => g.id === id);
        if (!group) {
            return res.status(404).json({ success: false, error: "Group not found" });
        }
        return res.json({ success: true, data: group });
    }
    catch (error) {
        console.error("Get group error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "Failed to read group",
        });
    }
});
app.post("/api/data-logger/groups", (req, res) => {
    try {
        const { name, addressIds } = req.body;
        if (!name || typeof name !== "string") {
            return res
                .status(400)
                .json({ success: false, error: "Group name is required" });
        }
        const newGroup = createGroup(name.trim(), Array.isArray(addressIds) ? addressIds : []);
        return res.json({ success: true, data: newGroup });
    }
    catch (error) {
        console.error("Create group error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "Failed to create group",
        });
    }
});
app.put("/api/data-logger/groups/:id", (req, res) => {
    try {
        const { id } = req.params;
        const { name, addressIds } = req.body;
        if (!name || typeof name !== "string") {
            return res
                .status(400)
                .json({ success: false, error: "Group name is required" });
        }
        const updated = updateGroup(id, name.trim(), Array.isArray(addressIds) ? addressIds : []);
        if (!updated) {
            return res.status(404).json({ success: false, error: "Group not found" });
        }
        return res.json({ success: true, data: updated });
    }
    catch (error) {
        console.error("Update group error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "Failed to update group",
        });
    }
});
app.delete("/api/data-logger/groups/:id", (req, res) => {
    try {
        const { id } = req.params;
        const deleted = deleteGroup(id);
        if (!deleted) {
            return res.status(404).json({ success: false, error: "Group not found" });
        }
        return res.json({ success: true, data: deleted });
    }
    catch (error) {
        console.error("Delete group error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "Failed to delete group",
        });
    }
});
app.post("/api/data-logger/update-groups", (req, res) => {
    try {
        const { id, groupIds } = req.body;
        if (!id || !Array.isArray(groupIds)) {
            return res
                .status(400)
                .json({ success: false, error: "id and groupIds array are required" });
        }
        const updated = updateAddressGroups(id, groupIds);
        if (!updated) {
            return res
                .status(404)
                .json({ success: false, error: "Address not found" });
        }
        return res.json({ success: true, data: updated });
    }
    catch (error) {
        console.error("Update address groups error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error
                ? error.message
                : "Failed to update address groups",
        });
    }
});
// Remove tracking completely
app.post("/api/data-logger/remove-tracking", (req, res) => {
    try {
        const { address } = req.body;
        if (!address) {
            return res.status(400).json({
                success: false,
                error: "ADS address is required",
            });
        }
        removeDataLoggerAddress(address);
        const removed = removeTracking(address);
        if (!removed) {
            return res.status(404).json({
                success: false,
                error: "Address is not being tracked",
            });
        }
        return res.json({
            success: true,
            data: removed,
        });
    }
    catch (error) {
        console.error("Remove tracking error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "Failed to remove tracking",
        });
    }
});
// Get tracking status
app.get("/api/data-logger/status", (_req, res) => {
    try {
        const config = getTrackingStatus();
        return res.json({
            success: true,
            data: config,
        });
    }
    catch (error) {
        console.error("Data logger status error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error
                ? error.message
                : "Failed to read data logger status",
        });
    }
});
// Get stored values for a tracked address
app.get("/api/data-logger/samples/:id", (req, res) => {
    try {
        const { id } = req.params;
        const samples = getHistory(id);
        return res.json({
            success: true,
            data: samples,
        });
    }
    catch (error) {
        console.error("Data logger samples error:", error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "Failed to read samples",
        });
    }
});
// -------------------Helpers-------------------------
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
async function subscribeToPLCData() {
    if (!client)
        return;
    for (const [key, entry] of Object.entries(plcPath)) {
        plcSubscriptions[key] = await client.subscribe({
            target: entry.path,
            callback: (data) => sendToFrontend(entry.event, data.value),
            cycleTime: subCycleTime,
        });
    }
    console.log("PLC subscriptions started");
}
async function clearSubscriptions() {
    if (!client)
        return;
    for (const key of Object.keys(plcSubscriptions)) {
        if (plcSubscriptions[key]) {
            try {
                await client.unsubscribe(plcSubscriptions[key]);
            }
            catch (error) {
                console.error(`${key} unsubscribe error:`, error);
            }
            finally {
                plcSubscriptions[key] = undefined;
            }
        }
    }
}
// -------------------WebSockets-------------------------
wss.on("connection", (ws) => {
    console.log("Frontend WebSocket connected");
    ws.on("close", () => {
        console.log("Frontend WebSocket disconnected");
    });
    ws.on("error", (error) => {
        console.error("WebSocket error:", error);
    });
});
// ----------------------Server endpoints----------------------
app.get("/api/status", (_req, res) => {
    res.json({
        backend: true,
        plcConnected,
        isLocal: client?.connection.isLocal,
        clientName: currentClientId,
    });
});
// ----------------------PLC Connection----------------------
app.post("/api/StartConnectingPLC", async (req, res) => {
    try {
        const { clientId, targetAmsNetId, targetAdsPort, routerAddress, routerTcpPort, localAmsNetId, localAdsPort, rawClient, } = req.body;
        if (!targetAmsNetId || !targetAdsPort) {
            return res.status(400).json({
                success: false,
                error: "Invalid PLC connection configuration",
            });
        }
        currentClientId = clientId;
        // Clean up active subscriptions first
        await clearSubscriptions();
        // Safely disconnect and release previous client instance
        if (client) {
            try {
                await client.disconnect();
            }
            catch (error) {
                console.error("Previous PLC disconnect error:", error);
            }
            client = null;
        }
        plcConnected = false;
        // Instantiate new fresh ADS client
        const newClient = new Client({
            targetAmsNetId,
            targetAdsPort: Number(targetAdsPort),
            routerAddress: routerAddress || undefined,
            routerTcpPort: routerTcpPort ? Number(routerTcpPort) : undefined,
            localAmsNetId: localAmsNetId || undefined,
            localAdsPort: localAdsPort ? Number(localAdsPort) : undefined,
            rawClient: rawClient ?? false,
        });
        // Establish socket connection
        await newClient.connect();
        // Assign instance after successful connection
        client = newClient;
        plcConnected = true;
        console.log("Connected to PLC");
        initializeDataLogger(client, sendToFrontend);
        const config = getConfig();
        for (const tracked of config.addresses) {
            if (tracked.enabled) {
                addDataLoggerAddress(tracked.address);
            }
        }
        void startDataLogger();
        await subscribeToPLCData();
        return res.json({
            success: true,
            message: "PLC is found and connected",
        });
    }
    catch (error) {
        plcConnected = false;
        await clearSubscriptions();
        if (client) {
            try {
                await client.disconnect();
            }
            catch (_) { }
            client = null;
        }
        console.error("PLC connection error:", error);
        return res.status(503).json({
            success: false,
            error: error instanceof Error ? error.message : "Unknown PLC connection error",
        });
    }
});
//----------------------Write----------------------
app.post("/api/write-plc", async (req, res) => {
    try {
        if (!plcConnected || !client) {
            return res.status(503).json({
                success: false,
                error: "PLC is not connected",
            });
        }
        const { path: varPath, value } = req.body;
        if (!varPath) {
            return res.status(400).json({
                success: false,
                error: "PLC variable path is required",
            });
        }
        const result = await client.writeValue(varPath, value);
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
//----------------------Pneumatics (read by address, momentary write)----------------------
const MOMENTARY_TTL_MS = 1500;
const momentaryTimers = new Map();
async function forceMomentaryFalse(path) {
    const timer = momentaryTimers.get(path);
    if (timer) {
        clearTimeout(timer);
        momentaryTimers.delete(path);
    }
    if (!client || !plcConnected)
        return;
    try {
        await client.writeValue(path, false);
    }
    catch (error) {
        console.error("Momentary write(false) failed:", path, error);
    }
}
app.post("/api/read-plc-vars", async (req, res) => {
    if (!plcConnected || !client) {
        return res.status(503).json({ success: false, error: "PLC not connected" });
    }
    const paths = req.body?.paths;
    if (!Array.isArray(paths) ||
        paths.length > 100 ||
        !paths.every((p) => typeof p === "string" && p.trim() !== "")) {
        return res.status(400).json({ success: false, error: "Invalid paths" });
    }
    const data = {};
    await Promise.all(paths.map(async (p) => {
        try {
            const result = await client.readValue(p);
            data[p] = { value: result.value };
        }
        catch (error) {
            data[p] = {
                error: error instanceof Error ? error.message : "Read failed",
            };
        }
    }));
    return res.json({ success: true, data });
});
// active=true needs a heartbeat inside MOMENTARY_TTL_MS, otherwise it is forced to false.
app.post("/api/write-momentary", async (req, res) => {
    const { path: varPath, active } = req.body ?? {};
    if (typeof varPath !== "string" || varPath.trim() === "") {
        return res
            .status(400)
            .json({ success: false, error: "PLC variable path is required" });
    }
    if (!plcConnected || !client) {
        return res.status(503).json({ success: false, error: "PLC is not connected" });
    }
    try {
        if (active === true) {
            const existing = momentaryTimers.get(varPath);
            if (existing)
                clearTimeout(existing);
            momentaryTimers.set(varPath, setTimeout(() => void forceMomentaryFalse(varPath), MOMENTARY_TTL_MS));
            await client.writeValue(varPath, true);
        }
        else {
            await forceMomentaryFalse(varPath);
        }
        return res.json({ success: true });
    }
    catch (error) {
        await forceMomentaryFalse(varPath);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : "PLC write failed",
        });
    }
});
//----------------------Read----------------------
app.get("/api/read-plc", async (_req, res) => {
    if (!plcConnected || !client) {
        return res.status(503).json({
            success: false,
            error: "PLC not connected",
        });
    }
    try {
        const keys = Object.keys(plcPath);
        const results = await Promise.all(keys.map((key) => client.readValue(plcPath[key].path)));
        const data = {};
        keys.forEach((key, index) => {
            const targetDataKey = plcPath[key].dataKey;
            data[targetDataKey] = results[index].value;
        });
        return res.json({
            success: true,
            data,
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
// Guard: Catch-all for undefined /api/* routes so they NEVER fall through to HTML
app.all("/api/{*splat}", (req, res) => {
    res.status(404).json({
        success: false,
        error: `API route not found: ${req.method} ${req.originalUrl}`,
    });
});
// Catch-all route
app.get("/{*splat}", (_req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});
httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Backend server running on port ${PORT}`);
    console.log(`HMI available at http://localhost:${PORT}`);
    console.log(`WebSocket server running on port ${PORT}/ws`);
});
