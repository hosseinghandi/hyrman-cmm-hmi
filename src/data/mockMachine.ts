import type { Machine } from "../types/machine";

export const mockMachine: Machine = {
  name: "Machine 01",
  connected: true,

  joints: [
    {
      id: 1,

      motor1: {
        position: 0,
        speed: 0,
        current: 0,
        enabled: true,
        error: false,
      },

      motor2: {
        position: 0,
        speed: 0,
        current: 0,
        enabled: true,
        error: false,
      },

      virtualMotor: {
        position: 0,
        speed: 0,
        current: 0,
        enabled: true,
        error: false,
      },

      enabled: true,
      info: "",
      error: "",
    },
  ],
};
