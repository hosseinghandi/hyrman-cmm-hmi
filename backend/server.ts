import express from "express";
import cors from "cors";
import { Client } from "ads-client";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

//strategy =>
// to initailaize only the server run on the port
// from frontend after checking some condition will tell to backend start connecting the plc and send
// client structure to backend which is need to connect to plc
// backend returns connection situatio
// if connection was successful frontend asks for data

// this client is hard coded and should be came from
// const client = new Client({
//   targetAmsNetId: "10.1.176.164.1.1",
//   targetAdsPort: 851,
//   routerAddress: "192.168.0.11",
//   routerTcpPort: 48898,
//   localAmsNetId: "172.20.10.3.1.1",
//   localAdsPort: 32750,
//   rawClient: true,
// });

interface PlcConfig {
  targetAmsNetId: string;
  targetAdsPort: number;
  routerAddress: string;
  routerTcpPort: number;
  localAmsNetId: string;
  localAdsPort: number;
  rawClient: boolean;
}

let client = new Client({
  targetAmsNetId: "",
  targetAdsPort: 0,
  routerAddress: "",
  routerTcpPort: 0,
  localAmsNetId: "",
  localAdsPort: 0,
  rawClient: false,
});

const axisPath = "gDevices.gJoints";
const boardsPath = "gHl.AdsStat";
const boardsCtrl = "gHl.AdsCtrl";

let plcConnected = false;

// async function connectToPlc() {
//   try {
//     const connection = await client.connect();
//     plcConnected = true;
//     if (plcConnected) {
//       console.log("Connected to PLC");
//       console.log("Target AMS:", connection.targetAmsNetId);
//       console.log("Local AMS:", connection.localAmsNetId);
//       console.log("Local ADS Port:", connection.localAdsPort);
//     }
//   } catch (error) {
//     plcConnected = false;
//     console.error("PLC connection error:", error);
//   }
// }

// Read PLC data
app.get("/api/read-plc", async (_req, res) => {
  if (!client || !plcConnected) {
    return res.status(503).json({
      success: false,
      error: "PLC not connected",
    });
  }

  try {
    const [axisResult, boardsResult, boardsCtrlResult] = await Promise.all([
      client.readValue(axisPath),
      client.readValue(boardsPath),
      client.readValue(boardsCtrl),
    ]);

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

app.post("/api/StartConnectingPLC", async (req, res) => {
  try {
    const {
      targetAmsNetId,
      targetAdsPort,
      routerAddress,
      routerTcpPort,
      localAmsNetId,
      localAdsPort,
      rawClient,
    } = req.body;

    if (
      !targetAmsNetId ||
      !targetAdsPort ||
      !routerAddress ||
      !routerTcpPort ||
      !localAmsNetId ||
      !localAdsPort
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid PLC connection configuration",
      });
    }

    // Disconnect previous PLC if connected
    if (client && plcConnected) {
      try {
        await client.disconnect();
      } catch (error) {
        console.error("Previous PLC disconnect error:", error);
      }
    }

    plcConnected = false;

    // Create client from frontend configuration
    client = new Client({
      targetAmsNetId,
      targetAdsPort,
      routerAddress,
      routerTcpPort,
      localAmsNetId,
      localAdsPort,
      rawClient: true,
    });

    // Wait for actual PLC connection
    const connection = await client.connect();

    plcConnected = true;

    console.log("Connected to PLC");
    console.log("Target AMS:", connection.targetAmsNetId);
    console.log("Local AMS:", connection.localAmsNetId);
    console.log("Local ADS Port:", connection.localAdsPort);

    return res.json({
      success: true,
      message: "PLC is found and connected",
    });
  } catch (error) {
    plcConnected = false;
    console.error("PLC connection error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown PLC connection error";

    return res.status(503).json({
      success: false,
      error: message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
