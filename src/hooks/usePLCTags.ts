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
  virtual: PlcAxis;
  axis1: PlcAxis;
  axis2: PlcAxis;
}

interface PlcData {
  axis: PlcJoint[];
  sensors: unknown[];
  control: unknown[];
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

function mapJoints(axisData: PlcJoint[]): Joint[] {
  if (!Array.isArray(axisData)) {
    return [];
  }

  return axisData.map((joint, index) => {
    const jointId = index + 1;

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
      id: jointId,
      motor1,
      motor2,
      virtualMotor,
      enabled,
      info: "",
      error: hasError ? "Motor error" : "",
    };
  });
}

export function usePLCTags() {
  const [machine, setMachine] = useState<Machine>({
    name: "CMM",
    connected: false,
    joints: [],
    sensors: [],
    control: [],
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

      /*
       * The PLC axis data is an array.
       *
       * axis[0] -> Joint 1
       * axis[1] -> Joint 2
       * axis[2] -> Joint 3
       * ...
       *
       * We do NOT use Object.entries().
       */

      const axisData = Array.isArray(data.axis) ? data.axis : [];

      /*
       * Sensors are deliberately NOT interpreted.
       *
       * We only preserve the array because the UI needs
       * to know sensors.length.
       */

      const sensorData = Array.isArray(data.sensors) ? data.sensors : [];
      const controlData = Array.isArray(data.control) ? data.sensors : [];
      console.log(sensorData);
      const joints = mapJoints(axisData);

      /*
       * IMPORTANT:
       *
       * machine contains the complete PLC-derived data.
       * User settings are NOT applied here.
       */
      setMachine({
        name: "CMM",
        connected: true,
        joints,
        sensors: sensorData,
        control: controlData,
      });

      setError("");

      console.log("PLC axis count:", axisData.length);

      console.log("PLC sensor count:", sensorData.length);

      console.log(
        "Joint IDs:",
        joints.map((joint) => joint.id),
      );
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

    return () => {
      clearInterval(timer);
    };
  }, []);

  return {
    machine,
    error,
  };
}
