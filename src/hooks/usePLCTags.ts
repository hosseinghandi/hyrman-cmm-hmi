import { useEffect, useState } from "react";
import type { Machine } from "../types/machine";
import type { Joint } from "../types/joint";

const API_URL = "http://localhost:3001";

interface PlcAxis {
  bErrorActive: boolean;
  bPowerOnDone: boolean;
  bStandstill: boolean;
  rActualPosition: number;
  rActualVelocity: number;
  rActualTorque: number;
  rEcondersError: number;
}

interface PlcJoint {
  axis1: PlcAxis;
  axis2: PlcAxis;
  virtual: PlcAxis;
}

interface PlcData {
  axis: Record<string, PlcJoint>;
  sensors: unknown;
}

function createMotor(axis: PlcAxis) {
  return {
    position: axis.rActualPosition,
    speed: axis.rActualVelocity,
    current: axis.rActualTorque,
    enabled: axis.bPowerOnDone,
    error: axis.bErrorActive,
  };
}

function mapJoints(axisData: Record<string, PlcJoint>): Joint[] {
  return Object.values(axisData).map((joint, index) => ({
    id: index + 1,

    motor1: createMotor(joint.axis1),
    motor2: createMotor(joint.axis2),
    virtualMotor: createMotor(joint.virtual),

    enabled:
      joint.axis1.bPowerOnDone ||
      joint.axis2.bPowerOnDone ||
      joint.virtual.bPowerOnDone,

    info: "",
    error:
      joint.axis1.bErrorActive ||
      joint.axis2.bErrorActive ||
      joint.virtual.bErrorActive
        ? "Motor error"
        : "",
  }));
}

export function usePLCTags() {
  const [machine, setMachine] = useState<Machine>({
    name: "CMM",
    connected: false,
    joints: [],
  });

  const [error, setError] = useState("");

  async function readPLC() {
    try {
      const response = await fetch(`${API_URL}/api/read-plc`);

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "PLC read failed");
      }

      const data = result.data as PlcData;
      console.log(data);
      setMachine({
        name: "CMM",
        connected: true,
        joints: mapJoints(data.axis),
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
    readPLC();

    const timer = setInterval(readPLC, 500);

    return () => clearInterval(timer);
  }, []);

  return {
    machine,
    error,
  };
}
