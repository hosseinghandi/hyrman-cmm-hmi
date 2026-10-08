import { useEffect, useState } from "react";

import type { JointUnitConfig, JointUnitsConfig } from "../types/jointUnit";

const JOINT_UNITS_KEY = "machine-control-joint-units";

function isValidConfig(value: unknown): value is JointUnitConfig {
  if (!value || typeof value !== "object") {
    return false;
  }

  const config = value as Partial<JointUnitConfig>;

  if (config.type === "linear") {
    return config.unit === "m" || config.unit === "mm";
  }

  if (config.type === "rotary") {
    return config.unit === "deg" || config.unit === "rad";
  }

  return false;
}

function loadJointUnits(): JointUnitsConfig {
  const saved = localStorage.getItem(JOINT_UNITS_KEY);

  if (!saved) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(saved);

    if (!parsed || typeof parsed !== "object") {
      return {};
    }

    const result: JointUnitsConfig = {};

    Object.entries(parsed as Record<string, unknown>).forEach(
      ([key, value]) => {
        const jointIndex = Number(key);

        if (
          Number.isInteger(jointIndex) &&
          jointIndex >= 0 &&
          isValidConfig(value)
        ) {
          result[jointIndex] = value;
        }
      },
    );

    return result;
  } catch {
    localStorage.removeItem(JOINT_UNITS_KEY);
    return {};
  }
}

export function useJointUnits() {
  const [jointUnits, setJointUnits] = useState<JointUnitsConfig>({});

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const savedUnits = loadJointUnits();

    setJointUnits(savedUnits);
    setLoaded(true);
  }, []);

  const saveJointUnits = (config: JointUnitsConfig) => {
    const normalizedConfig: JointUnitsConfig = {};

    Object.entries(config).forEach(([key, value]) => {
      const jointIndex = Number(key);

      if (
        Number.isInteger(jointIndex) &&
        jointIndex >= 0 &&
        isValidConfig(value)
      ) {
        normalizedConfig[jointIndex] = value;
      }
    });

    localStorage.setItem(JOINT_UNITS_KEY, JSON.stringify(normalizedConfig));

    setJointUnits(normalizedConfig);
  };

  const updateJointUnit = (jointIndex: number, config: JointUnitConfig) => {
    setJointUnits((previous) => {
      const updated: JointUnitsConfig = {
        ...previous,
        [jointIndex]: config,
      };

      localStorage.setItem(JOINT_UNITS_KEY, JSON.stringify(updated));

      return updated;
    });
  };

  const getJointUnit = (jointIndex: number) => {
    return jointUnits[jointIndex];
  };

  const resetJointUnits = () => {
    localStorage.removeItem(JOINT_UNITS_KEY);
    setJointUnits({});
  };

  return {
    jointUnits,
    loaded,
    saveJointUnits,
    updateJointUnit,
    getJointUnit,
    resetJointUnits,
  };
}
