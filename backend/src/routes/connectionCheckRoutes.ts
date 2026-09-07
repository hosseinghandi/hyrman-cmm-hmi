import { Router, Request, Response } from "express";
import net from "net";

import { getPlcClient, isPlcConnected } from "../../plcService";

const router = Router();

router.post("/connection-check", async (req: Request, res: Response) => {
  const body = req.body;

  const routerAddress = body.routerAddress;
  const routerTcpPort = Number(body.routerTcpPort);
  const targetAmsNetId = body.targetAmsNetId;
  const targetAdsPort = Number(body.targetAdsPort);
  const localAmsNetId = body.localAmsNetId;
  const localAdsPort = Number(body.localAdsPort);

  const result = {
    backend: {
      success: true,
      message: "Backend is running",
    },

    config: {
      success: true,
      message: "Configuration is valid",
    },

    router: {
      success: false,
      message: "",
    },

    ads: {
      success: false,
      message: "",
    },

    plcRuntime: {
      success: false,
      message: "",
      state: "",
    },

    target: {
      routerAddress,
      routerTcpPort,
      targetAmsNetId,
      targetAdsPort,
      localAmsNetId,
      localAdsPort,
    },
  };

  // --------------------------------------------------
  // 1. Check configuration
  // --------------------------------------------------

  if (
    !routerAddress ||
    !routerTcpPort ||
    !targetAmsNetId ||
    !targetAdsPort ||
    !localAmsNetId ||
    !localAdsPort
  ) {
    result.config.success = false;
    result.config.message = "One or more ADS configuration values are missing";
  }

  if (
    routerTcpPort <= 0 ||
    routerTcpPort > 65535 ||
    targetAdsPort <= 0 ||
    targetAdsPort > 65535 ||
    localAdsPort <= 0 ||
    localAdsPort > 65535
  ) {
    result.config.success = false;
    result.config.message = "One or more ADS ports are invalid";
  }

  // --------------------------------------------------
  // 2. Check Router TCP connection
  // --------------------------------------------------

  if (result.config.success) {
    try {
      await new Promise<void>((resolve, reject) => {
        const socket = new net.Socket();

        socket.setTimeout(3000);

        socket.connect(routerTcpPort, routerAddress, () => {
          socket.destroy();
          resolve();
        });

        socket.on("error", (error) => {
          socket.destroy();
          reject(error);
        });

        socket.on("timeout", () => {
          socket.destroy();
          reject(new Error("Connection timeout"));
        });
      });

      result.router.success = true;
      result.router.message = `Router reachable at ${routerAddress}:${routerTcpPort}`;
    } catch (error) {
      result.router.message =
        error instanceof Error
          ? `Router connection failed: ${error.message}`
          : "Router connection failed";
    }
  } else {
    result.router.message = "Skipped because configuration is invalid";
  }

  // --------------------------------------------------
  // 3. Check existing ADS connection
  // --------------------------------------------------

  const plc = getPlcClient();

  if (!plc) {
    result.ads.message =
      "No ADS client has been created. Connect to the PLC first.";
  } else if (!isPlcConnected()) {
    result.ads.message = "ADS client is not connected to the target PLC.";
  } else {
    result.ads.success = true;
    result.ads.message = `ADS connected to ${targetAmsNetId}:${targetAdsPort}`;
  }

  // --------------------------------------------------
  // 4. Check PLC Runtime
  // --------------------------------------------------

  if (!result.ads.success) {
    result.plcRuntime.message =
      "Skipped because ADS connection is not available";
  } else if (plc) {
    try {
      const state = await plc.readState();

      result.plcRuntime.success = true;
      result.plcRuntime.state = String(state.adsState);
      result.plcRuntime.message = `PLC Runtime is responding. ADS state: ${state.adsState}`;
    } catch (error) {
      result.plcRuntime.message =
        error instanceof Error
          ? `PLC Runtime check failed: ${error.message}`
          : "PLC Runtime check failed";
    }
  }

  return res.json(result);
});

export default router;
