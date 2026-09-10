import type { PlcData } from "./PLCData";

export interface Machine {
  name: string;
  connected: boolean;
  plcData: PlcData;
}
