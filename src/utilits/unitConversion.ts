import type { JointUnitConfig } from "../types/jointUnit";

export interface DisplayValue {
  value: number;
  unit: string;
}

export function convertPosition(
  value: number, // Base units: meters (linear) or radians (rotary)
  config: JointUnitConfig,
): DisplayValue {
  if (config.type === "linear") {
    switch (config.unit) {
      case "mm":
        return {
          value: value * 1000,
          unit: "mm",
        };

      case "m":
      default:
        return {
          value,
          unit: "m",
        };
    }
  }

  // Rotary
  switch (config.unit) {
    case "deg":
      return {
        value: (value * 180) / Math.PI,
        unit: "°",
      };

    case "rad":
    default:
      return {
        value,
        unit: "rad",
      };
  }
}

export function convertSpeed(
  value: number, // Base units: m/s (linear) or rad/s (rotary)
  config: JointUnitConfig,
): DisplayValue {
  if (config.type === "linear") {
    switch (config.unit) {
      case "mm":
        return {
          value: value * 1000,
          unit: "mm/s",
        };

      case "m":
      default:
        return {
          value,
          unit: "m/s",
        };
    }
  }

  // Rotary
  switch (config.unit) {
    case "deg":
      return {
        value: (value * 180) / Math.PI,
        unit: "°/s",
      };

    case "rad":
    default:
      return {
        value,
        unit: "rad/s",
      };
  }
}
