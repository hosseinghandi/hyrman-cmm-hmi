import express from "express";
import cors from "cors";
import { Client } from "ads-client";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const client = new Client({
  targetAmsNetId: "10.1.176.164.1.1",
  targetAdsPort: 851,
  routerAddress: "192.168.0.11",
  routerTcpPort: 48898,
  localAmsNetId: "172.20.10.3.1.1",
  localAdsPort: 32750,
  rawClient: true,
});

const axisPath = "gDevices.gJoints";
const boardsPath = "gHl.AdsStat";
const boardsCtrl = "gHl.AdsCtrl";

let plcConnected = false;

async function connectToPlc() {
  try {
    const connection = await client.connect();
    plcConnected = true;
    if (plcConnected) {
      console.log("Connected to PLC");
      console.log("Target AMS:", connection.targetAmsNetId);
      console.log("Local AMS:", connection.localAmsNetId);
      console.log("Local ADS Port:", connection.localAdsPort);
    }
  } catch (error) {
    plcConnected = false;
    console.error("PLC connection error:", error);
  }
}

app.get("/", (_req, res) => {
  res.json({
    state: "Ready to read ADS",
    value: plcConnected,
  });
});

app.get("/api/read-plc", async (_req, res) => {
  try {
    if (!plcConnected) {
      return res.status(503).json({
        success: false,
        error: "PLC not connected",
      });
    }

    console.log("Reading:", axisPath);
    const axisResult = await client.readValue(axisPath);

    console.log("Reading:", boardsPath);
    const boardsResult = await client.readValue(boardsPath);

    console.log("Reading:", boardsPath);
    const boardsCtrlResult = await client.readValue(boardsCtrl);

    console.dir(axisResult.value, { depth: null });
    console.dir(boardsResult.value, { depth: null });
    console.dir(boardsCtrlResult.value, { depth: null });

    return res.json({
      success: true,
      data: {
        axis: axisResult.value,
        sensors: boardsResult.value,
        control: boardsCtrlResult.value,
      },
    });
  } catch (error) {
    console.error("ADS read error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown ADS error";

    return res.status(500).json({
      success: false,
      error: message,
    });
  }
});

connectToPlc();

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
