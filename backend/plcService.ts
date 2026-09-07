import { Client } from "ads-client";
import type { PlcConfig } from "../backend/src/type/client";

let plc: Client | null = null;

export function createPlcClient(config: PlcConfig) {
  plc = new Client({
    targetAmsNetId: config.targetAmsNetId,
    targetAdsPort: config.targetAdsPort,
    routerAddress: config.routerAddress,
    routerTcpPort: config.routerTcpPort,
    localAmsNetId: config.localAmsNetId,
    localAdsPort: config.localAdsPort,
  });

  return plc;
}

export function getPlcClient() {
  return plc;
}

export function isPlcConnected() {
  return plc?.connection?.connected ?? false;
}

export async function connectToPlc() {
  if (!plc) {
    throw new Error("PLC client is not configured");
  }

  return await plc.connect();
}
