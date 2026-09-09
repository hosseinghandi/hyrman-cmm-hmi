import { useEffect, useState } from "react";

import type { Machine } from "../types/machine";
import type { Joint } from "../types/joint";
import type { ClientFormData } from "../types/form";
import type { PlcAxis, PlcData, PlcJoint } from "../types/PLCtags";
const API_URL = "http://localhost:3001";

function createMotor(axis: PlcAxis) {
  return {
    position: axis.rActualPosition,
    speed: axis.rActualVelocity,
    current: axis.rActualTorque,
    enabled: axis.bPowerOnDone,
    error: axis.bErrorActive,
  };
}

function mapJoints(axisData: PlcJoint[]): Joint[] {
  if (!Array.isArray(axisData)) {
    return [];
  }

  return axisData.map((joint, index) => {
    const motor1 = createMotor(joint.axis1);
    const motor2 = createMotor(joint.axis2);
    const virtualMotor = createMotor(joint.virtual);

    const enabled =
      joint.axis1.bPowerOnDone ||
      joint.axis2.bPowerOnDone ||
      joint.virtual.bPowerOnDone;

    const hasError =
      joint.axis1.bErrorActive ||
      joint.axis2.bErrorActive ||
      joint.virtual.bErrorActive;

    return {
      id: index + 1,
      motor1,
      motor2,
      virtualMotor,
      enabled,
      info: "",
      error: hasError ? "Motor error" : "",
    };
  });
}

export function usePLCTags(client: ClientFormData | undefined) {
  const [machine, setMachine] = useState<Machine>({
    name: client?.name ?? "New client",
    connected: false,
    joints: [],
    sensors: [],
    control: [],
  });

  const [error, setError] = useState("");

  async function connectToPLC() {
    if (!client) {
      return false;
    }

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

      const axisData = Array.isArray(data.axis) ? data.axis : [];

      const sensorData = Array.isArray(data.sensors) ? data.sensors : [];

      const controlData = Array.isArray(data.control) ? data.control : [];

      const joints = mapJoints(axisData);

      setMachine({
        name: client?.name ?? "",
        connected: true,
        joints,
        sensors: sensorData,
        control: controlData,
      });

      setError("");
    } catch (error) {
      setMachine((previous) => ({
        ...previous,
        name: client?.name ?? "",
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
