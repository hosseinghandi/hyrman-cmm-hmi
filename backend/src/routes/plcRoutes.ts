import { Router, Request, Response } from "express";
import { ReadValueResult } from "ads-client";

import {
  createPlcClient,
  getPlcClient,
  isPlcConnected,
  connectToPlc,
} from "../../plcService";

import type { PlcConfig } from "../type/client";

const router = Router();

router.post("/connect", async (req: Request, res: Response) => {
  try {
    const body = req.body;

    const config: PlcConfig = {
      targetAmsNetId: body.targetAmsNetId,
      targetAdsPort: Number(body.targetAdsPort),
      routerAddress: body.routerAddress,
      routerTcpPort: Number(body.routerTcpPort),
      localAmsNetId: body.localAmsNetId,
      timeoutDelay: 10000,
      localAdsPort: Number(body.localAdsPort),
    };

    console.log("Connecting to PLC...");
    console.log("Target AMS:", config.targetAmsNetId);
    console.log("Target ADS Port:", config.targetAdsPort);
    console.log("Router:", `${config.routerAddress}:${config.routerTcpPort}`);
    console.log("Local AMS:", config.localAmsNetId);
    console.log("Local ADS Port:", config.localAdsPort);

    createPlcClient(config);

    const connection = await connectToPlc();

    if (!isPlcConnected()) {
      return res.status(503).json({
        success: false,
        connected: false,
        error: "ADS client did not establish a connection",
      });
    }

    console.log("PLC connected successfully");
    console.log("Assigned local AMS:", connection.localAmsNetId);
    console.log("Assigned local ADS port:", connection.localAdsPort);

    return res.json({
      success: true,
      connected: true,

      targetAmsNetId: connection.targetAmsNetId,
      targetAdsPort: config.targetAdsPort,

      localAmsNetId: connection.localAmsNetId,
      localAdsPort: connection.localAdsPort,
    });
  } catch (error) {
    console.error("PLC connection failed:", error);

    const message =
      error instanceof Error ? error.message : "Unknown PLC connection error";

    return res.status(500).json({
      success: false,
      connected: false,
      error: message,
    });
  }
});

// READ PLC DATA
router.get("/read-plc", async (_req: Request, res: Response) => {
  try {
    const plc = getPlcClient();

    if (!plc || !isPlcConnected()) {
      return res.status(503).json({
        success: false,
        error: "PLC not connected",
      });
    }

    const axisPath = "gDevices.gJoints";
    const boardsPath = "gHl.AdsStat";

    console.log("Reading:", axisPath);
    const valueAx: ReadValueResult = await plc.readValue(axisPath);

    console.log("Reading:", boardsPath);
    const valueBo: ReadValueResult = await plc.readValue(boardsPath);

    return res.json({
      success: true,
      variable: {
        axis: axisPath,
        sensors: boardsPath,
      },
      data: {
        axis: valueAx,
        sensors: valueBo,
      },
    });
  } catch (error) {
    console.error("PLC read error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown PLC read error";

    return res.status(500).json({
      success: false,
      error: message,
    });
  }
});

export default router;
