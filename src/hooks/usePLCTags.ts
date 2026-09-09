import { useEffect, useState } from "react";
import type { Machine } from "../types/machine";
import type { ClientFormData } from "../types/form";

import type { PlcData } from "../types/PLCData";

const API_URL = "http://localhost:3001";

export function usePLCTags(
  client: ClientFormData | undefined,
  clientName: string,
) {
  const [machine, setMachine] = useState<Machine>({
    name: clientName,
    connected: false,
    joints: [],
    sensors: [],
    axisCtrl: [],
  });

  const [error, setError] = useState("");

  async function connectToPLC() {
    if (!client) return false;

    try {
      const plcConfig = {
        targetAmsNetId: client.targetAmsNetId,
        targetAdsPort: Number(client.targetAdsPort),
        routerAddress: client.routerAddress,
        routerTcpPort: Number(client.routerTcpPort),
        localAmsNetId: client.localAmsNetId,
        localAdsPort: Number(client.localAdsPort),
        rawClient: false,
      };

      const response = await fetch(`${API_URL}/api/StartConnectingPLC`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(plcConfig),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "PLC connection failed");
      }

      setMachine((previous) => ({
        ...previous,
        name: client.name,
        connected: true,
      }));

      setError("");
      return true;
    } catch (error) {
      setMachine((previous) => ({
        ...previous,
        name: client.name,
        connected: false,
      }));

      setError(
        error instanceof Error ? error.message : "PLC connection failed",
      );

      return false;
    }
  }
  async function readPLC() {
    try {
      const response = await fetch(`${API_URL}/api/read-plc`);

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "PLC read failed");
      }

      const data = result.data as PlcData;
      const axisData = Array.isArray(data.joints) ? data.joints : [];
      const sensorData = Array.isArray(data.sensors) ? data.sensors : [];
      const controlData = Array.isArray(data.axisCtrl) ? data.axisCtrl : [];
      console.log(data.joints);
      setMachine({
        name: clientName,
        connected: true,
        joints: axisData,
        sensors: sensorData,
        axisCtrl: controlData,
      });

      setError("");
    } catch (error) {
      setMachine((previous) => ({
        ...previous,
        connected: false,
      }));

      setError(error instanceof Error ? error.message : "PLC read failed");
    }
  }

  useEffect(() => {
    if (!client) {
      setMachine((previous) => ({
        ...previous,
        name: "",
        connected: false,
      }));

      setError("");

      return;
    }

    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;

    async function start() {
      const connected = await connectToPLC();

      if (!connected || cancelled) {
        return;
      }

      await readPLC();

      if (cancelled) {
        return;
      }

      timer = setInterval(readPLC, 1000);
    }

    start();

    return () => {
      cancelled = true;

      if (timer) {
        clearInterval(timer);
      }
    };
  }, [client]);
  return {
    machine,
    error,
  };
}
