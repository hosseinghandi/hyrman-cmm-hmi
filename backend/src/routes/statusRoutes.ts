import { Router, Request, Response } from "express";

import { getPlcClient, isPlcConnected } from "../../plcService";

const router = Router();

// PLC STATUS
router.get("/status", async (_req: Request, res: Response) => {
  const plc = getPlcClient();

  if (!plc) {
    return res.status(503).json({
      connected: false,
      message: "PLC is not configured",
    });
  }

  if (!isPlcConnected()) {
    return res.status(503).json({
      connected: false,
      message: "PLC is disconnected",
    });
  }

  try {
    const plcState = await plc.readState();

    return res.json({
      connected: true,
      plcState: plcState.adsState,
      routerAddress: plc.settings.routerAddress,
      targetAmsNetId: plc.settings.targetAmsNetId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    return res.status(500).json({
      connected: true,
      error: "Failed to read PLC state",
      details: message,
    });
  }
});

export default router;
