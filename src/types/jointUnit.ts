export type AxisType = "linear" | "rotary";

export type LinearUnit = "m" | "mm";

export type RotaryUnit = "rad" | "deg";

export type JointUnit = LinearUnit | RotaryUnit;

export interface JointUnitConfig {
  type: AxisType;
  unit: JointUnit;
}

export type JointUnitsConfig = Record<number, JointUnitConfig>;

export const DEFAULT_JOINT_UNIT: JointUnitConfig = {
  type: "rotary",
  unit: "deg",
};

export function getDefaultJointUnit(type: AxisType): JointUnitConfig {
  if (type === "linear") {
    return {
      type: "linear",
      unit: "mm",
    };
  }

  return {
    type: "rotary",
    unit: "deg",
  };
}
